#!/usr/bin/env node
/**
 * Post-build step (runs after `vite build`): turns the single-page app into a site
 * crawlers can read without executing JavaScript.
 *
 *  - writes dist/<route>/index.html for every page, with that page's own <title>,
 *    description, canonical URL, Open Graph/Twitter tags and JSON-LD in <head>
 *  - puts real, readable content (headings, text, links) inside #root; React replaces
 *    it on load, but search engines, link previews and AI crawlers see it immediately
 *  - generates sitemap.xml and rss.xml from the same data files the site renders
 *
 * Metadata comes from src/seo/meta.js, the same functions the pages use at runtime.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import {
	homeMeta, skillsMeta, projectsMeta, projectMeta, blogsMeta, blogMeta, contactMeta,
} from "../src/seo/meta.js";
import { SITE_URL, SITE_NAME, OG_IMAGE_SIZE, assetUrl, pageUrl, cleanTitle, DEFAULT_IMAGE } from "../src/seo/site.js";

const ROOT = resolve(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const DATA = join(ROOT, "public/data");
const json = (p) => JSON.parse(readFileSync(join(DATA, p), "utf8"));
const text = (p) => (existsSync(join(DATA, p)) ? readFileSync(join(DATA, p), "utf8") : "");

if (!existsSync(join(DIST, "index.html"))) throw new Error("dist/index.html not found. Run `vite build` first.");
const template = readFileSync(join(DIST, "index.html"), "utf8");

const personal = json("personal.json");
const experiences = json("experience.json");
const education = json("education.json");
const skills = json("skills.json");
const projects = json("projects/index.json");
const blogs = json("blogs/index.json");

// ── tiny helpers ────────────────────────────────────────────────────────────
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (s = "") => s.replace(/\*\*/g, "");
const today = new Date().toISOString().slice(0, 10);
const rfc822 = (iso) => new Date(`${iso}T09:00:00Z`).toUTCString();

/** Minimal markdown -> HTML for the subset the site uses (headings, lists, quotes, code, inline). */
function md(src, { dropTitle = false } = {}) {
	const inline = (t) =>
		esc(t)
			.replace(/!\[([^\]]*)\]\(([^)]*)\)/g, '<img src="$2" alt="$1" loading="lazy">')
			.replace(/\[([^\]]+)\]\(([^)]*)\)/g, (_, label, href) =>
				`<a href="${/^\/[^.]*[^/]$/.test(href) ? `${href}/` : href}">${label}</a>`)
			.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
			.replace(/\*([^*]+)\*/g, "<em>$1</em>")
			.replace(/`([^`]+)`/g, "<code>$1</code>");
	const out = [];
	let list = null;
	let code = null;
	let fenceLang = "";
	let fenceTitle = "";
	let quote = [];
	let table = [];
	const flushTable = () => {
		if (!table.length) return;
		const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
		const [head, , ...rows] = table;
		out.push(`<table><thead><tr>${cells(head).map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
		table = [];
	};
	const flushQuote = () => {
		if (!quote.length) return;
		const m = quote[0].match(/^\[!(\w+)\]\s*(.*)$/);
		const titles = { NOTE: "Note", TIP: "Tip", WARNING: "Heads up", SUMMARY: "Key takeaways", EXPERIENCE: "From my own projects" };
		if (m && titles[m[1].toUpperCase()]) {
			const rest = quote.slice(1).filter(Boolean);
			const isList = rest.length && rest.every((l) => /^[-*]\s+/.test(l));
			const inner = isList ? `<ul>${rest.map((l) => `<li>${inline(l.replace(/^[-*]\s+/, ""))}</li>`).join("")}</ul>` : rest.map((l) => `<p>${inline(l)}</p>`).join("");
			out.push(`<blockquote><p><strong>${esc(m[2] || titles[m[1].toUpperCase()])}</strong></p>${inner}</blockquote>`);
		} else {
			out.push(`<blockquote>${quote.filter(Boolean).map((l) => `<p>${inline(l)}</p>`).join("")}</blockquote>`);
		}
		quote = [];
	};
	const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
	let first = true;
	for (const raw of src.split("\n")) {
		const line = raw.trim();
		if (line.startsWith("```")) {
			if (code) {
				const body = code.join("\n");
				if (fenceLang === "chart") {
					try {
						const spec = JSON.parse(body);
						out.push(`<figure><figcaption>${esc(spec.title ?? "")}${spec.subtitle ? ` (${esc(spec.subtitle)})` : ""}</figcaption><table><tbody>${spec.data.map((d) => `<tr><th>${esc(d.label)}</th><td>${esc(String(d.display ?? d.value))}</td></tr>`).join("")}</tbody></table>${spec.source ? `<p><small>Source: ${esc(spec.source)}</small></p>` : ""}</figure>`);
					} catch { /* ignore invalid chart */ }
				} else if (fenceLang === "tabs") {
					const parts = body.split(/^---\s*(\S+)\s*$/m).slice(1);
					for (let i = 0; i < parts.length; i += 2) {
						out.push(`<p><strong>${esc(parts[i])}</strong></p><pre><code class="language-${esc(parts[i])}">${esc((parts[i + 1] ?? "").replace(/^\n+|\n+$/g, ""))}</code></pre>`);
					}
				} else if (fenceLang === "widget") {
					out.push(`<p><em>${esc(body.trim() || "Interactive widget (requires JavaScript).")}</em></p>`);
				} else if (fenceLang === "mermaid") {
					out.push(`<figure><pre><code>${esc(body)}</code></pre>${fenceTitle ? `<figcaption>${esc(fenceTitle)} (diagram source)</figcaption>` : ""}</figure>`);
				} else {
					out.push(`<pre><code>${esc(body)}</code></pre>`);
				}
				code = null;
			} else {
				closeList();
				const info = line.slice(3).trim();
				fenceLang = info.split(/\s+/)[0];
				fenceTitle = info.match(/title="([^"]*)"/)?.[1] ?? "";
				code = [];
			}
			continue;
		}
		if (code) { code.push(raw); continue; }
		if (line.startsWith(">")) { closeList(); quote.push(line.replace(/^>\s?/, "")); continue; }
		flushQuote();
		if (line.startsWith("|")) { closeList(); table.push(line); continue; }
		flushTable();
		const ol = line.match(/^\d+\.\s+(.*)/);
		if (line.startsWith("- ") || ol) {
			const type = ol ? "ol" : "ul";
			if (list !== type) { closeList(); out.push(`<${type}>`); list = type; }
			out.push(`<li>${inline(ol ? ol[1] : line.slice(2))}</li>`);
			continue;
		}
		closeList();
		if (!line) continue;
		if (line.startsWith("# ")) {
			if (first && dropTitle) { first = false; continue; }
			out.push(`<h1>${inline(line.slice(2))}</h1>`);
		} else if (line.startsWith("## ")) out.push(`<h2>${inline(line.slice(3))}</h2>`);
		else if (line.startsWith("### ")) out.push(`<h3>${inline(line.slice(4))}</h3>`);
		else out.push(`<p>${inline(line)}</p>`);
		first = false;
	}
	closeList();
	flushQuote();
	flushTable();
	return out.join("\n");
}

const nav = `<nav aria-label="Primary"><a href="/">Home</a> <a href="/skills/">Skills</a> <a href="/projects/">Projects</a> <a href="/blogs/">Blogs</a> <a href="/contact/">Contact</a></nav>`;
const projectHref = (p) => (p.hasWriteup ? `/project/${p.id}/` : p.link?.startsWith("/") ? `${p.link}/` : p.link);
const projectItem = (p) => {
	const href = projectHref(p);
	const title = esc(cleanTitle(p.title));
	return `<li>${href ? `<a href="${esc(href)}">${title}</a>` : title}: ${esc(p.description)} <small>(${esc(p.techStack)})</small></li>`;
};
const postItem = (b) =>
	`<li><a href="/blogs/${b.slug}/">${esc(b.title)}</a> <small>${esc(b.date)} · ${b.readTime} min read</small><br>${esc(b.excerpt)}</li>`;

// ── routes ──────────────────────────────────────────────────────────────────
const routes = [];

routes.push({
	meta: homeMeta({ personal, experiences, education }),
	body: `<h1>${esc(personal.fullName)}: ${esc(personal.title)}</h1>
<p>${esc(personal.description)}</p>
<h2>Work experience</h2>
${experiences.map((e) => `<h3>${esc(e.title)} at <a href="${esc(e.link)}">${esc(e.company)}</a> <small>(${esc(e.duration)}, ${esc(e.location)})</small></h3>
<p>${esc(e.summary)}</p><ul>${e.highlights.map((h) => `<li>${esc(strip(h))}</li>`).join("")}</ul>`).join("\n")}
<h2>Featured projects</h2>
<ul>${projects.filter((p) => p.featured).map(projectItem).join("")}</ul>
<p><a href="/projects/">All projects</a></p>
<h2>Latest from the blog</h2>
<ul>${blogs.slice(0, 3).map(postItem).join("")}</ul>
<h2>Skills</h2>
${skills.skillsList.map((g) => `<h3>${esc(g.title)}</h3><p>${g.items.map(esc).join(", ")}</p>`).join("")}
<h2>Publications</h2>
<ul>${education.publications.map((p) => `<li><a href="${esc(p.link)}">${esc(p.title)}</a> <small>(${esc(p.tech)}, ${esc(p.period)})</small></li>`).join("")}</ul>
<h2>Education and certifications</h2>
${education.education.map((e) => `<p>${esc(e.degree)}, <a href="${esc(e.link)}">${esc(e.institution)}</a> (${esc(e.duration)})</p>`).join("")}
<ul>${education.certifications.map((c) => `<li><a href="${esc(c.link)}">${esc(c.title)}</a>, ${esc(c.issuer)} (${esc(c.date)})</li>`).join("")}</ul>
<p>Get in touch: <a href="/contact/">contact</a>, <a href="${esc(personal.linkedin)}">LinkedIn</a>, <a href="${esc(personal.github)}">GitHub</a>.</p>`,
});

routes.push({
	meta: skillsMeta(),
	body: `<h1>Skills and tech stack</h1>
${skills.skillsList.map((g) => `<h2>${esc(g.title)}</h2><ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("")}`,
});

routes.push({
	meta: projectsMeta(projects),
	body: `<h1>AI projects and case studies</h1>
<h2>Professional work</h2><ul>${projects.filter((p) => p.category === "work").map(projectItem).join("")}</ul>
<h2>Academic research</h2><ul>${projects.filter((p) => p.category === "academic").map(projectItem).join("")}</ul>`,
});

for (const p of projects.filter((x) => x.hasWriteup)) {
	routes.push({
		meta: projectMeta(p),
		body: `<p><a href="/projects/">← All projects</a></p>${md(text(`projects/${p.id}.md`))}
<h2>Tech stack</h2><p>${esc(p.techStack)}</p>`,
	});
}

routes.push({
	meta: blogsMeta(blogs),
	body: `<h1>Blog: AI agents, RAG and LLMs in production</h1><ul>${blogs.map(postItem).join("")}</ul>`,
});

blogs.forEach((b, i) => {
	const prev = blogs[i - 1];
	const next = blogs[i + 1];
	routes.push({
		meta: blogMeta(b),
		body: `<p><a href="/blogs/">← All posts</a></p>
<article><h1>${esc(b.title)}</h1>
<p><small>By ${esc(personal.fullName)} · <time datetime="${b.published}">${esc(b.date)}</time> · ${b.readTime} min read · ${b.tags.map(esc).join(", ")}</small></p>
${md(text(`blogs/${b.slug}.md`), { dropTitle: true })}</article>
<nav aria-label="More posts">${prev ? `<a href="/blogs/${prev.slug}/">← ${esc(prev.title)}</a> ` : ""}${next ? `<a href="/blogs/${next.slug}/">${esc(next.title)} →</a>` : ""}</nav>`,
	});
});

routes.push({
	meta: contactMeta(),
	body: `<h1>Contact ${esc(personal.fullName)}</h1>
<p>Open to AI/ML engineering roles and projects. Typical reply within 6 hours.</p>
<ul><li>Email: <a href="mailto:${esc(personal.email)}">${esc(personal.email)}</a></li>
<li>LinkedIn: <a href="${esc(personal.linkedin)}">${esc(personal.linkedin)}</a></li>
<li>GitHub: <a href="${esc(personal.github)}">${esc(personal.github)}</a></li></ul>`,
});

// ── render ──────────────────────────────────────────────────────────────────
const HEAD_TAGS = [
	/<title>[\s\S]*?<\/title>\s*/gi,
	/<meta\s+name="(description|robots|twitter:[^"]+)"[^>]*>\s*/gi,
	/<meta\s+property="(og:[^"]+|article:[^"]+)"[^>]*>\s*/gi,
	/<link\s+rel="canonical"[^>]*>\s*/gi,
	/<script[^>]*id="ld-json"[^>]*>[\s\S]*?<\/script>\s*/gi,
];
const PRERENDER_CSS = `<style>.prerender{max-width:860px;margin:0 auto;padding:2rem 1.5rem 4rem;color:#d1d5db;font:16px/1.7 Inter,system-ui,sans-serif;background:#0a0a0f;min-height:100vh}.prerender a{color:#22d3ee}.prerender h1,.prerender h2,.prerender h3{color:#fff;font-family:'Space Grotesk',Inter,sans-serif;line-height:1.2}.prerender nav a{margin-right:1rem}.prerender pre{background:#111827;padding:1rem;overflow:auto;border-radius:8px}.prerender small{color:#9ca3af}.prerender img{max-width:100%;height:auto}.prerender table{border-collapse:collapse;width:100%;display:block;overflow-x:auto}.prerender th,.prerender td{border:1px solid #374151;padding:.5rem .75rem;text-align:left;vertical-align:top}</style>`;

function headFor({ meta }) {
	const url = pageUrl(meta.path);
	const image = assetUrl(meta.image ?? DEFAULT_IMAGE);
	const t = [
		`<title>${esc(meta.title)}</title>`,
		`<meta name="description" content="${esc(meta.description)}" />`,
		`<link rel="canonical" href="${url}" />`,
		`<meta name="robots" content="${meta.noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1"}" />`,
		`<meta property="og:type" content="${meta.type ?? "website"}" />`,
		`<meta property="og:site_name" content="${SITE_NAME}" />`,
		`<meta property="og:title" content="${esc(meta.title)}" />`,
		`<meta property="og:description" content="${esc(meta.description)}" />`,
		`<meta property="og:url" content="${url}" />`,
		`<meta property="og:image" content="${image}" />`,
		`<meta property="og:image:width" content="${OG_IMAGE_SIZE.width}" />`,
		`<meta property="og:image:height" content="${OG_IMAGE_SIZE.height}" />`,
		`<meta property="og:image:alt" content="${esc(meta.title)}" />`,
		meta.type === "article" && meta.published ? `<meta property="article:published_time" content="${meta.published}" />` : "",
		`<meta name="twitter:card" content="summary_large_image" />`,
		`<meta name="twitter:title" content="${esc(meta.title)}" />`,
		`<meta name="twitter:description" content="${esc(meta.description)}" />`,
		`<meta name="twitter:image" content="${image}" />`,
		meta.jsonLd ? `<script type="application/ld+json" id="ld-json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>` : "",
	];
	return t.filter(Boolean).join("\n    ");
}

function render(route) {
	let html = template;
	for (const re of HEAD_TAGS) html = html.replace(re, "");
	html = html.replace("</head>", `    ${headFor(route)}\n    ${PRERENDER_CSS}\n  </head>`);
	html = html.replace(
		'<div id="root"></div>',
		`<div id="root"><div class="prerender">${nav}<main>${route.body}</main></div></div>`,
	);
	return html;
}

for (const route of routes) {
	const html = render(route);
	const path = route.meta.path;
	const file = path === "/" ? join(DIST, "index.html") : join(DIST, path.replace(/^\//, ""), "index.html");
	mkdirSync(join(file, ".."), { recursive: true });
	writeFileSync(file, html);
}

// ── sitemap.xml ─────────────────────────────────────────────────────────────
const urls = routes.map(({ meta }) => {
	const blog = blogs.find((b) => meta.path === `/blogs/${b.slug}`);
	const priority = meta.path === "/" ? "1.0" : blog ? "0.7" : meta.path.startsWith("/project/") ? "0.7" : "0.8";
	const lastmod = blog ? blog.updated ?? blog.published : today;
	const img = blog?.ogImage ? `\n    <image:image><image:loc>${assetUrl(blog.ogImage)}</image:loc></image:image>` : "";
	return `  <url>\n    <loc>${pageUrl(meta.path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>${img}\n  </url>`;
});
writeFileSync(
	join(DIST, "sitemap.xml"),
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`,
);

// ── rss.xml ─────────────────────────────────────────────────────────────────
const items = blogs.map((b) => `    <item>
      <title>${esc(b.title)}</title>
      <link>${pageUrl(`/blogs/${b.slug}`)}</link>
      <guid isPermaLink="true">${pageUrl(`/blogs/${b.slug}`)}</guid>
      <pubDate>${rfc822(b.published)}</pubDate>
      <description>${esc(b.excerpt)}</description>
${b.tags.map((t) => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`);
writeFileSync(
	join(DIST, "rss.xml"),
	`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME}: Blog</title>
    <link>${pageUrl("/blogs")}</link>
    <description>AI agents, RAG, MCP and LLMs in production.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`,
);

console.log(`prerender: ${routes.length} pages, sitemap.xml (${urls.length} urls), rss.xml (${blogs.length} posts)`);
