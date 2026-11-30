// Per-route SEO metadata. Pages call these at runtime (via useSeo) and the build-time
// prerender script calls the same functions, so titles/descriptions can never drift.
import { SITE_NAME, DEFAULT_IMAGE, clip, cleanTitle, withBrand } from "./site.js";
import {
	personSchema, websiteSchema, breadcrumbSchema, blogPostSchema, blogSchema, projectSchema, collectionSchema, graph,
} from "./schema.js";
import { pageUrl } from "./site.js";

const crumbs = (...rest) => breadcrumbSchema([{ name: "Home", path: "/" }, ...rest]);

export function homeMeta({ personal = {}, experiences = [], education = {} } = {}) {
	return {
		title: `${SITE_NAME} | AI/ML Engineer: Agents, RAG & Voice AI`,
		description: clip(personal.description ?? "AI/ML Engineer building production agentic systems."),
		path: "/",
		image: DEFAULT_IMAGE,
		jsonLd: graph(websiteSchema(), personSchema(personal, experiences, education)),
	};
}

export const skillsMeta = () => ({
	title: withBrand("Skills & Tech Stack"),
	description:
		"Tech stack of an AI/ML engineer: LangGraph, MCP, RAG, voice agents, PyTorch, FastAPI, PostgreSQL (PGvector), AWS, GCP, Azure, Docker and Kubernetes.",
	path: "/skills",
	image: DEFAULT_IMAGE,
	jsonLd: graph(crumbs({ name: "Skills", path: "/skills" })),
});

export const projectsMeta = (projects = []) => ({
	title: withBrand("AI Projects & Case Studies"),
	description:
		"Production agentic systems and research: air-gapped no-code agent builder, document forgery detection, voice agents, multi-agent supply-chain and trading platforms, and RAG chatbots.",
	path: "/projects",
	image: DEFAULT_IMAGE,
	jsonLd: graph(
		crumbs({ name: "Projects", path: "/projects" }),
		collectionSchema(
			"AI Projects & Case Studies",
			"Production agentic systems and academic research by Mani Prakash Reddy.",
			"/projects",
			projects.filter((p) => p.hasWriteup).map((p) => ({ url: pageUrl(`/project/${p.id}`), name: cleanTitle(p.title) })),
		),
	),
});

export const projectMeta = (project) => ({
	title: withBrand(cleanTitle(project.title)),
	description: clip(project.description),
	path: `/project/${project.id}`,
	image: DEFAULT_IMAGE,
	type: "article",
	jsonLd: graph(
		crumbs({ name: "Projects", path: "/projects" }, { name: cleanTitle(project.title), path: `/project/${project.id}` }),
		projectSchema(project),
	),
});

export const blogsMeta = (blogs = []) => ({
	title: withBrand("Blog: AI Agents, RAG & LLMs in Production"),
	description:
		"Practical write-ups on building multi-agent systems, RAG pipelines, MCP servers, vector search, fine-tuning and shipping LLMs to production.",
	path: "/blogs",
	image: blogs[0]?.ogImage ?? DEFAULT_IMAGE,
	jsonLd: graph(crumbs({ name: "Blog", path: "/blogs" }), blogSchema(blogs)),
});

export const blogMeta = (blog) => ({
	title: withBrand(blog.title),
	description: clip(blog.excerpt),
	path: `/blogs/${blog.slug}`,
	image: blog.ogImage ?? blog.coverImage ?? DEFAULT_IMAGE,
	type: "article",
	published: blog.published,
	tags: blog.tags,
	jsonLd: graph(
		crumbs({ name: "Blog", path: "/blogs" }, { name: blog.title, path: `/blogs/${blog.slug}` }),
		blogPostSchema(blog),
	),
});

export const contactMeta = () => ({
	title: `Contact ${SITE_NAME} | Hire an AI/ML Engineer`,
	description:
		"Get in touch about AI/ML engineering roles and projects: LLM agents, RAG, MCP and voice AI. Email, LinkedIn, GitHub or the contact form. Typical reply within 6 hours.",
	path: "/contact",
	image: DEFAULT_IMAGE,
	jsonLd: graph(
		crumbs({ name: "Contact", path: "/contact" }),
		{ "@type": "ContactPage", url: pageUrl("/contact"), name: `Contact ${SITE_NAME}` },
	),
});

export const notFoundMeta = () => ({
	title: `Page not found | ${SITE_NAME}`,
	description: "This page doesn't exist.",
	path: "/404",
	noindex: true,
});
