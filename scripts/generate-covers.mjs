#!/usr/bin/env node
/**
 * Generates blog thumbnails + social share (Open Graph) images.
 *
 *   public/images/blogs/<slug>-cover.jpg  1200x630, artwork only (cards + post hero)
 *   public/images/blogs/<slug>-og.jpg     1200x630, artwork + title (link previews)
 *   public/images/og-default.jpg          1200x630, site-wide share image
 *
 * Needs Chromium/Chrome and ImageMagick (`convert`). Point CHROME at a binary if
 * it isn't on PATH:  CHROME=/path/to/chrome node scripts/generate-covers.mjs
 * Re-run after adding a post to public/data/blogs/index.json. Existing images are
 * overwritten, so any hand-made cover should use a different file name.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "public/images/blogs");
const TMP = join(tmpdir(), "portfolio-covers");

function findChrome() {
	if (process.env.CHROME) return process.env.CHROME;
	for (const bin of ["google-chrome", "chromium", "chromium-browser", "chrome"]) {
		try {
			return execFileSync("which", [bin]).toString().trim();
		} catch {
			/* try next */
		}
	}
	const pw = join(homedir(), ".cache/ms-playwright");
	if (existsSync(pw)) {
		for (const d of readdirSync(pw).filter((n) => n.startsWith("chromium-")).sort().reverse()) {
			const p = join(pw, d, "chrome-linux64/chrome");
			if (existsSync(p)) return p;
		}
	}
	throw new Error("Chrome/Chromium not found. Set CHROME=/path/to/chrome");
}

const ACCENTS = {
	AI: "#06b6d4", "Multi-Agent": "#8b5cf6", Engineering: "#22d3ee", RAG: "#84cc16", LLMs: "#f472b6",
	Production: "#f97316", DevOps: "#4ade80", MCP: "#c084fc", Tooling: "#38bdf8", "Vector DB": "#fb923c",
	Search: "#34d399", "Fine-Tuning": "#fbbf24", LoRA: "#a78bfa", Prompting: "#86efac", Product: "#f87171",
	Design: "#60a5fa", "Graph RAG": "#2dd4bf", Reranking: "#e879f9", Architecture: "#fde047", "Open Source": "#fb7185", "Voice AI": "#22c55e", "Security": "#f43f5e", "Evaluation": "#818cf8", "Agents": "#facc15", "Computer Vision": "#ff7a59", "Career": "#c4b5fd", "Cloudflare": "#f6821f", "LangGraph": "#a3e635", "Deep Learning": "#38bdf8",
};

// ── Artwork: each motif draws in a 1000x260 box, in the post's accent colour ──
const S = (c, w = 2, o = 0.75) => `stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const node = (x, y, r, c, label = "") =>
	`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".16" ${S(c, 2.5, 0.95)}/>` +
	(label ? `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${Math.max(12, r * 0.42)}" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${label}</text>` : "");
const line = (x1, y1, x2, y2, c, o = 0.5, dash = "") =>
	`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${S(c, 2, o)} ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
const box = (x, y, w, h, c, o = 0.9, fillO = 0.1, rx = 10) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" fill-opacity="${fillO}" ${S(c, 2, o)}/>`;

const MOTIFS = {
	"building-multi-agent-systems": (c) => {
		const ring = [[240, 50], [240, 210], [760, 50], [760, 210], [500, 20], [500, 240]];
		return [
			...ring.map(([x, y]) => line(500, 130, x, y, c, 0.45, "6 6")),
			line(240, 50, 240, 210, c, 0.25), line(760, 50, 760, 210, c, 0.25),
			node(500, 130, 62, c, "ORCH"),
			...ring.map(([x, y], i) => node(x, y, 30, c, `A${i + 1}`)),
			node(90, 130, 34, c, "IN"), node(910, 130, 34, c, "OUT"),
			line(124, 130, 438, 130, c, 0.6), line(562, 130, 876, 130, c, 0.6),
		].join("");
	},
	"rag-pipelines-at-scale": (c) => {
		const docs = [0, 1, 2, 3].map((i) => box(40 + i * 18, 60 + i * 14, 110, 140, c, 0.5 + i * 0.12, 0.08)).join("");
		const chunks = [0, 1, 2, 3, 4].map((i) => box(300 + (i % 2) * 70, 55 + i * 34, 56, 24, c, 0.8, 0.18, 6)).join("");
		return [
			docs, line(190, 130, 290, 130, c, 0.7), chunks,
			line(440, 130, 520, 130, c, 0.7),
			`<polygon points="530,60 680,110 680,150 530,200" fill="${c}" fill-opacity=".14" ${S(c, 2.5, 0.9)}/>`,
			line(690, 130, 770, 130, c, 0.7),
			`<circle cx="800" cy="120" r="34" ${S(c, 4, 0.95)}/><line x1="824" y1="146" x2="850" y2="176" ${S(c, 6, 0.95)}/>`,
			line(870, 130, 900, 130, c, 0.7), node(940, 130, 40, c, "LLM"),
		].join("");
	},
	"deploying-llms-to-production": (c) => {
		const bars = [40, 70, 55, 110, 95, 150, 180].map((h, i) => box(60 + i * 62, 230 - h, 40, h, c, 0.9, 0.12 + i * 0.03, 6)).join("");
		return [
			bars, line(40, 232, 500, 232, c, 0.6),
			`<polyline points="520,200 580,190 640,150 700,170 760,90 820,110 900,40" ${S(c, 3, 0.95)}/>`,
			...[[580, 190], [700, 170], [820, 110], [900, 40]].map(([x, y]) => node(x, y, 8, c)),
			box(560, 20, 110, 36, c, 0.8, 0.14, 8), `<text x="615" y="44" text-anchor="middle" font-size="16" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">$ / 1M tok</text>`,
		].join("");
	},
	"building-mcp-servers": (c) => {
		const tools = [[760, 40, "DB"], [760, 130, "API"], [760, 220, "FS"]];
		return [
			node(120, 130, 56, c, "LLM"),
			line(176, 130, 330, 130, c, 0.8),
			`<path d="M330 100 h40 v60 h-40 z M370 112 h22 M370 148 h22" ${S(c, 4, 0.95)}/>`,
			box(400, 70, 200, 120, c, 0.95, 0.14, 16),
			`<text x="500" y="138" text-anchor="middle" font-size="30" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">MCP</text>`,
			...tools.flatMap(([x, y, l]) => [line(600, 130, x - 60, y, c, 0.55, "6 6"), box(x - 60, y - 26, 120, 52, c, 0.9, 0.12, 12),
				`<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="22" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${l}</text>`]),
		].join("");
	},
	"vector-search-internals": (c) => {
		const layers = [[210, 6], [140, 9], [70, 13]];
		const rnd = (i) => ((Math.sin(i * 91.7) + 1) / 2);
		const out = [];
		layers.forEach(([y, n], li) => {
			out.push(`<ellipse cx="500" cy="${y + 20}" rx="440" ry="${18 + li * 4}" fill="${c}" fill-opacity="${0.05 + li * 0.02}" ${S(c, 1.5, 0.3)}/>`);
			const pts = Array.from({ length: n }, (_, i) => [90 + (i + rnd(i + li)) * (820 / n), y + 8 + rnd(i * 3 + li) * 28]);
			pts.forEach((p, i) => { if (i) out.push(line(pts[i - 1][0], pts[i - 1][1], p[0], p[1], c, 0.55)); });
			pts.forEach(([x, yy]) => out.push(node(x, yy, 6 + (2 - li) * 1.5, c)));
		});
		out.push(line(500, 60, 500, 235, c, 0.9, "4 6"), `<circle cx="500" cy="60" r="12" fill="${c}" ${S(c, 2, 1)}/>`);
		return out.join("");
	},
	"fine-tuning-strategies": (c) => {
		const grid = (x, y, cols, rows, s, o) => Array.from({ length: cols * rows }, (_, i) => box(x + (i % cols) * (s + 4), y + Math.floor(i / cols) * (s + 4), s, s, c, 0.6, o * (0.4 + ((i * 37) % 10) / 14), 3)).join("");
		const t = (x, txt) => `<text x="${x}" y="240" text-anchor="middle" font-size="22" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${txt}</text>`;
		return [
			grid(60, 20, 8, 8, 20, 0.35), t(150, "W (frozen)"),
			`<text x="330" y="140" text-anchor="middle" font-size="56" fill="${c}" font-family="Inter, sans-serif" font-weight="300">+</text>`,
			grid(420, 20, 2, 8, 20, 0.7), t(450, "B"),
			`<text x="530" y="140" text-anchor="middle" font-size="40" fill="${c}" font-family="Inter, sans-serif" font-weight="300">×</text>`,
			grid(580, 80, 8, 2, 20, 0.7), t(660, "A"),
			`<text x="800" y="140" text-anchor="middle" font-size="56" fill="${c}" font-family="Inter, sans-serif" font-weight="300">=</text>`,
			grid(850, 60, 3, 3, 28, 0.9), t(900, "W′ (merged)"),
		].join("");
	},
	"prompt-engineering-patterns": (c) => {
		const lines = (x, y, n) => Array.from({ length: n }, (_, i) => line(x, y + i * 24, x + 150 - ((i * 53) % 70), y + i * 24, c, 0.6)).join("");
		return [
			`<text x="40" y="190" font-size="220" fill="${c}" fill-opacity=".9" font-family="JetBrains Mono, monospace" font-weight="300">{</text>`,
			lines(160, 70, 5),
			box(380, 40, 230, 70, c, 0.9, 0.12, 18), lines(400, 65, 2),
			box(420, 140, 230, 70, c, 0.9, 0.2, 18), lines(440, 165, 2),
			`<path d="M690 70 l50 60 l-50 60" ${S(c, 6, 0.95)}/>`,
			...[0, 1, 2].map((i) => node(800 + i * 52, 130, 18, c)),
			`<text x="920" y="190" font-size="220" fill="${c}" fill-opacity=".9" font-family="JetBrains Mono, monospace" font-weight="300">}</text>`,
		].join("");
	},
	"ai-product-design": (c) => [
		`<path d="M500 10 L620 50 V130 C620 190 565 230 500 250 C435 230 380 190 380 130 V50 Z" fill="${c}" fill-opacity=".14" ${S(c, 4, 0.95)}/>`,
		`<path d="M450 130 l38 38 l68 -78" ${S(c, 12, 1)}/>`,
		...[[110, 70], [110, 190], [890, 70], [890, 190]].flatMap(([x, y]) => [node(x, y, 26, c), line(x + (x < 500 ? 26 : -26), y, x < 500 ? 370 : 630, 130, c, 0.45, "6 6")]),
		...[[210, 130], [790, 130]].map(([x, y]) => `<rect x="${x - 50}" y="${y - 12}" width="100" height="24" rx="12" fill="${c}" fill-opacity=".2" ${S(c, 2, 0.8)}/>`),
	].join(""),
	"rag-architectures-explained": (c) => {
		const labels = ["NAIVE", "HYBRID", "RERANK", "GRAPH", "AGENTIC"];
		return labels.map((l, i) => {
			const x = 30 + i * 190, h = 70 + i * 38, y = 130 - h / 2;
			return box(x, y, 150, h, c, 0.55 + i * 0.11, 0.07 + i * 0.04, 14) +
				`<text x="${x + 75}" y="136" text-anchor="middle" font-size="19" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${l}</text>` +
				(i < 4 ? line(x + 156, 130, x + 184, 130, c, 0.8) : "");
		}).join("");
	},
	"lightrag-vs-graphrag-vs-hipporag": (c) => {
		const cluster = (cx, label, shape) => {
			const pts = Array.from({ length: 6 }, (_, i) => [cx + Math.cos((i / 6) * Math.PI * 2 + shape) * 105, 120 + Math.sin((i / 6) * Math.PI * 2 + shape) * 78]);
			return [
				...pts.map(([x, y]) => line(cx, 120, x, y, c, 0.5)),
				...pts.map(([x, y], i) => line(x, y, pts[(i + 1) % 6][0], pts[(i + 1) % 6][1], c, 0.22, "4 6")),
				node(cx, 120, 30, c), ...pts.map(([x, y]) => node(x, y, 13, c)),
				`<text x="${cx}" y="252" text-anchor="middle" font-size="22" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${label}</text>`,
			].join("");
		};
		return cluster(170, "LIGHT", 0.3) + cluster(500, "GRAPH", 0) + cluster(830, "HIPPO", 0.6);
	},
	"contextual-retrieval-hybrid-search-reranking": (c) => {
		const t = (x, y, s, sz = 20) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		return [
			box(30, 40, 150, 56, c, 0.9, 0.12, 12), t(105, 75, "BM25"),
			box(30, 164, 150, 56, c, 0.9, 0.12, 12), t(105, 199, "VECTOR"),
			line(180, 68, 290, 118, c, 0.7), line(180, 192, 290, 142, c, 0.7),
			node(330, 130, 46, c, "RRF"),
			line(376, 130, 440, 130, c, 0.7),
			`<polygon points="450,50 640,105 640,155 450,210" fill="${c}" fill-opacity=".12" ${S(c, 2.5, 0.9)}/>`, t(545, 136, "RERANK", 22),
			line(650, 130, 730, 130, c, 0.7),
			...[0, 1, 2].map((i) => box(740, 70 + i * 40, 110, 30, c, 0.95 - i * 0.2, 0.22 - i * 0.05, 8)),
			t(940, 140, "TOP 5", 20),
		].join("");
	},
	"mcp-code-mode-cloudflare": (c) => {
		const t = (x, y, s, sz = 20) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		const tools = Array.from({ length: 30 }, (_, i) => box(30 + (i % 6) * 62, 40 + Math.floor(i / 6) * 38, 50, 28, c, 0.45, 0.07, 6)).join("");
		return [
			tools, t(215, 250, "1.17M tokens of tools", 17),
			line(400, 130, 520, 130, c, 0.8), `<path d="M505 116 l16 14 l-16 14" ${S(c, 3, 0.9)}/>`, t(460, 108, "code", 18),
			`<rect x="540" y="30" width="430" height="200" rx="18" fill="${c}" fill-opacity=".05" ${S(c, 2, 0.6)} stroke-dasharray="8 8"/>`,
			box(580, 60, 160, 60, c, 0.95, 0.16, 12), t(660, 98, "search()", 22),
			box(580, 140, 160, 60, c, 0.95, 0.16, 12), t(660, 178, "execute()", 22),
			`<text x="850" y="140" text-anchor="middle" font-size="64" fill="${c}" fill-opacity=".9" font-family="JetBrains Mono, monospace" font-weight="700">&lt;/&gt;</text>`,
			t(850, 200, "~1K tokens", 18),
		].join("");
	},
	"rag-evaluation-golden-set-llm-judge": (c) => {
		const rows = [1, 1, 0, 1, 1].map((ok, i) =>
			box(40, 20 + i * 46, 270, 34, c, 0.6, 0.08, 8) + line(58, 37 + i * 46, 230, 37 + i * 46, c, 0.4) +
			`<path d="${ok ? `M266 ${37 + i * 46} l8 8 l16 -18` : `M268 ${28 + i * 46} l20 18 M288 ${28 + i * 46} l-20 18`}" ${S(ok ? c : "#f87171", 4, 1)}/>`).join("");
		return [
			rows, line(320, 130, 420, 130, c, 0.8),
			node(480, 130, 60, c, "JUDGE"), line(540, 130, 640, 130, c, 0.8),
			...[0.92, 0.78, 0.64, 0.86].map((v, i) => box(660, 40 + i * 52, 300, 30, c, 0.4, 0.05, 8) + `<rect x="662" y="${42 + i * 52}" width="${296 * v}" height="26" rx="6" fill="${c}" fill-opacity="${0.35 + i * 0.1}"/>`),
		].join("");
	},
	"agentic-rag-langgraph": (c) => {
		const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="19" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		return [
			box(40, 85, 170, 80, c, 0.95, 0.14, 14), t(125, 132, "RETRIEVE"),
			line(210, 125, 300, 125, c, 0.8), box(300, 85, 170, 80, c, 0.95, 0.14, 14), t(385, 132, "GRADE"),
			line(470, 125, 560, 125, c, 0.8), box(560, 85, 170, 80, c, 0.95, 0.14, 14), t(645, 132, "GENERATE"),
			line(730, 125, 800, 125, c, 0.8), node(860, 125, 44, c, "ANS"),
			`<path d="M385 85 C385 10 125 10 125 85" ${S(c, 3, 0.85)} stroke-dasharray="8 8"/>`, t(255, 28, "REWRITE + RETRY"),
			`<path d="M120 76 l5 12 l7 -12" ${S(c, 3, 0.9)}/>`, box(380, 190, 130, 40, c, 0.7, 0.1, 10), t(445, 217, "MAX 3"),
		].join("");
	},
	"cascaded-vs-speech-to-speech-voice-agents": (c) => {
		const wave = (x, y) => Array.from({ length: 9 }, (_, i) => `<rect x="${x + i * 9}" y="${y - (8 + ((i * 37) % 24))}" width="5" height="${16 + ((i * 37) % 48)}" rx="2.5" fill="${c}" fill-opacity=".8"/>`).join("");
		const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="19" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		return [
			wave(30, 60), line(120, 60, 170, 60, c, 0.7),
			box(170, 30, 120, 60, c, 0.9, 0.12, 12), t(230, 67, "STT"), line(290, 60, 330, 60, c, 0.7),
			box(330, 30, 120, 60, c, 0.9, 0.12, 12), t(390, 67, "LLM"), line(450, 60, 490, 60, c, 0.7),
			box(490, 30, 120, 60, c, 0.9, 0.12, 12), t(550, 67, "TTS"), line(610, 60, 660, 60, c, 0.7), wave(660, 60),
			wave(30, 200), line(120, 200, 170, 200, c, 0.7),
			box(170, 165, 440, 70, c, 0.95, 0.18, 14), t(390, 207, "SPEECH-TO-SPEECH MODEL"), line(610, 200, 660, 200, c, 0.7), wave(660, 200),
			t(900, 66, "cascade"), t(900, 206, "end-to-end"),
		].join("");
	},
	"air-gapped-rag-and-agents": (c) => {
		const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		return [
			`<rect x="190" y="10" width="620" height="240" rx="22" fill="${c}" fill-opacity=".05" ${S(c, 3, 0.8)} stroke-dasharray="14 10"/>`,
			node(300, 90, 36, c, "LLM"), node(440, 90, 36, c, "EMB"), node(580, 90, 36, c, "RR"), node(720, 90, 36, c, "VEC"),
			line(336, 90, 404, 90, c, 0.5), line(476, 90, 544, 90, c, 0.5), line(616, 90, 684, 90, c, 0.5),
			box(280, 160, 440, 56, c, 0.7, 0.1, 12), t(500, 195, "AGENTS + WORKFLOWS"),
			`<rect x="478" y="-4" width="44" height="36" rx="6" fill="#07070c" ${S(c, 3, 1)}/><path d="M488 -4 v-12 a12 12 0 0 1 24 0 v12" ${S(c, 3, 1)}/>`,
			`<path d="M40 100 a28 28 0 0 1 50 -18 a24 24 0 0 1 40 18 a20 20 0 0 1 -10 38 h-70 a20 20 0 0 1 -10 -38 z" ${S(c, 3, 0.5)}/><line x1="30" y1="150" x2="140" y2="60" ${S("#f87171", 5, 0.95)}/>`,
			t(90, 200, "no internet"),
		].join("");
	},
	"mcp-authorization-2026-07-28-spec": (c) => {
		const t = (x, y, s, sz = 20) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		return [
			box(30, 90, 190, 80, c, 0.95, 0.14, 14), t(125, 138, "CLIENT"),
			box(405, 90, 190, 80, c, 0.95, 0.14, 14), t(500, 138, "MCP SERVER"),
			box(780, 90, 190, 80, c, 0.95, 0.14, 14), t(875, 138, "AUTH SERVER"),
			line(220, 112, 405, 112, c, 0.7), line(220, 148, 405, 148, c, 0.7, "6 6"),
			line(595, 130, 780, 130, c, 0.4, "6 6"),
			`<path d="M875 20 c-34 8 -50 18 -50 44 c0 24 22 34 50 44 c28 -10 50 -20 50 -44 c0 -26 -16 -36 -50 -44z" fill="${c}" fill-opacity=".14" ${S(c, 3, 0.9)}/><path d="M858 62 l12 12 l24 -26" ${S(c, 5, 1)}/>`,
			box(250, 20, 130, 40, c, 0.9, 0.2, 20), t(315, 47, "TOKEN", 18),
			line(150, 90, 150, 60, c, 0.3), `<circle cx="125" cy="215" r="14" ${S(c, 3, 0.9)}/><line x1="139" y1="215" x2="190" y2="215" ${S(c, 3, 0.9)}/><line x1="172" y1="215" x2="172" y2="228" ${S(c, 3, 0.9)}/><line x1="186" y1="215" x2="186" y2="226" ${S(c, 3, 0.9)}/>`,
			t(500, 225, "validate aud · scopes · iss", 18),
		].join("");
	},
	"document-forgery-localization-segmentation": (c) => {
		const lines = (x, y, n) => Array.from({ length: n }, (_, i) => line(x, y + i * 24, x + 190 - ((i * 47) % 60), y + i * 24, c, 0.35)).join("");
		return [
			box(60, 10, 300, 240, c, 0.7, 0.05, 10), lines(84, 50, 7),
			box(84, 122, 150, 20, "#f87171", 1, 0.25, 4),
			`<text x="520" y="136" text-anchor="middle" font-size="44" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">→</text>`,
			box(640, 10, 300, 240, c, 0.7, 0.05, 10),
			`<rect x="664" y="122" width="150" height="20" rx="4" fill="#f87171" fill-opacity=".85"/>`,
			`<rect x="664" y="170" width="60" height="14" rx="4" fill="#f87171" fill-opacity=".35"/>`,
			`<text x="790" y="226" text-anchor="middle" font-size="19" fill="#f87171" font-family="JetBrains Mono, monospace" font-weight="700">MASK</text>`,
		].join("");
	},
	"langgraph-vs-crewai-vs-autogen-openai-agents-sdk": (c) => {
		const t = (x, y, s, sz = 22) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		const cards = [["LANGGRAPH", "graph"], ["CREWAI", "crew"], ["AUTOGEN", "chat"], ["AGENTS SDK", "hand"]];
		return cards.map(([l, k], i) => {
			const x = 25 + i * 245;
			const art = k === "graph" ? node(x + 60, 80, 14, c) + node(x + 125, 55, 14, c) + node(x + 125, 105, 14, c) + node(x + 180, 80, 14, c) + line(x + 74, 76, x + 111, 59, c, 0.6) + line(x + 74, 84, x + 111, 101, c, 0.6) + line(x + 139, 59, x + 166, 76, c, 0.6) + line(x + 139, 101, x + 166, 84, c, 0.6)
				: k === "crew" ? [0, 1, 2].map((j) => node(x + 70 + j * 50, 80, 20, c)).join("")
				: k === "chat" ? box(x + 40, 55, 90, 36, c, 0.8, 0.14, 14) + box(x + 100, 100, 90, 36, c, 0.8, 0.22, 14)
				: node(x + 70, 85, 22, c) + `<path d="M${x + 98} 85 h54" ${S(c, 3, 0.8)}/><path d="M${x + 144} 75 l12 10 l-12 10" ${S(c, 3, 0.8)}/>` + node(x + 186, 85, 22, c);
			return box(x, 20, 230, 220, c, 0.65, 0.06, 18) + art + t(x + 115, 215, l, 19);
		}).join("");
	},
	"sole-ai-engineer-five-production-agents": (c) => {
		const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="17" fill="${c}" font-family="JetBrains Mono, monospace" font-weight="700">${s}</text>`;
		const sats = [["HEALTH", 130, 130], ["SUPPLY", 300, 55], ["TRADING", 300, 205], ["POLICY", 700, 55], ["SALES", 700, 205]];
		return [
			...sats.map(([, x, y]) => line(500, 130, x, y, c, 0.45, "6 6")),
			node(500, 130, 70, c, "1"),
			...sats.map(([l, x, y]) => node(x, y, 42, c) + t(x, y + 6, l)),
			`<text x="870" y="136" text-anchor="middle" font-size="22" fill="${c}" fill-opacity=".85" font-family="JetBrains Mono, monospace" font-weight="700">5 agents</text>`,
		].join("");
	},
};
const FALLBACK = (c) => [node(500, 130, 60, c, "AI"), ...[0, 1, 2, 3, 4, 5].map((i) => node(500 + Math.cos(i) * 220, 130 + Math.sin(i) * 70, 24, c))].join("");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function page({ accent, art, title, tags, variant }) {
	const og = variant === "og";
	return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#07070c;font-family:Inter,sans-serif;position:relative}
.glow{position:absolute;inset:0;background:
 radial-gradient(circle at 18% 30%,${accent}38 0%,transparent 48%),
 radial-gradient(circle at 85% 80%,${accent}26 0%,transparent 45%)}
.grid{position:absolute;inset:0;opacity:.5;background-image:linear-gradient(${accent}1c 1px,transparent 1px),linear-gradient(90deg,${accent}1c 1px,transparent 1px);background-size:48px 48px;
 -webkit-mask-image:radial-gradient(ellipse at 50% 50%,#000 30%,transparent 85%)}
.art{overflow:visible;position:absolute;left:100px;width:1000px;height:260px;top:${og ? 70 : 185}px;filter:drop-shadow(0 0 14px ${accent}55)}
.meta{position:absolute;left:100px;right:100px;bottom:58px}
.tags{display:flex;gap:10px;margin-bottom:22px}
.tag{padding:6px 16px;border-radius:99px;border:1px solid ${accent}77;background:${accent}1f;color:${accent};font-weight:700;font-size:17px;letter-spacing:.14em;text-transform:uppercase}
h1{font-family:'Space Grotesk',sans-serif;font-size:${title.length > 52 ? 54 : 62}px;line-height:1.08;letter-spacing:-.025em;color:#fff;max-width:1000px}
.brand{position:absolute;left:100px;right:100px;bottom:${og ? 20 : 26}px;display:flex;justify-content:space-between;color:#8a8fa0;font-size:17px;font-family:'JetBrains Mono',monospace}
.brand b{color:${accent}}
</style></head><body><div class="glow"></div><div class="grid"></div>
<svg class="art" viewBox="0 0 1000 260">${art}</svg>
${og ? `<div class="meta"><div class="tags">${tags.slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div><h1>${esc(title)}</h1></div>` : ""}
<div class="brand"><span><b>mani.is-a.dev</b></span><span>Mani Prakash Reddy · AI/ML Engineer</span></div>
</body></html>`;
}

function render(chrome, html, outJpg) {
	mkdirSync(TMP, { recursive: true });
	const name = outJpg.split("/").pop().replace(/\.jpg$/, "");
	const htmlPath = join(TMP, `${name}.html`);
	const png = join(TMP, `${name}.png`);
	writeFileSync(htmlPath, html);
	execFileSync(chrome, [
		"--headless=new", "--no-sandbox", "--hide-scrollbars", "--force-device-scale-factor=1",
		"--window-size=1200,630", "--virtual-time-budget=3000", `--screenshot=${png}`, `file://${htmlPath}`,
	], { stdio: "ignore", timeout: 60000 });
	execFileSync("convert", [png, "-strip", "-quality", "84", "-sampling-factor", "4:2:0", outJpg]);
}

const chrome = findChrome();
mkdirSync(OUT, { recursive: true });
const blogs = JSON.parse(readFileSync(join(ROOT, "public/data/blogs/index.json"), "utf8"));

// Optional filter: node scripts/generate-covers.mjs <slug|og-default> [...]
const only = process.argv.slice(2);
for (const b of blogs.filter((p) => !only.length || only.includes(p.slug))) {
	const accent = ACCENTS[b.tags?.[0]] || "#06b6d4";
	const art = (MOTIFS[b.slug] || FALLBACK)(accent);
	for (const variant of ["cover", "og"]) {
		render(chrome, page({ accent, art, title: b.title, tags: b.tags || [], variant }), join(OUT, `${b.slug}-${variant}.jpg`));
	}
	console.log("✓", b.slug);
}

// Site-wide default share image
if (only.length && !only.includes("og-default")) process.exit(0);
const accent = "#22d3ee";
const art = [node(500, 130, 64, accent, "AGENT"), ...[[170, 60], [170, 200], [830, 60], [830, 200], [500, 18], [500, 242]].map(([x, y], i) => line(500, 130, x, y, accent, 0.45, "6 6") + node(x, y, 30, accent, ["RAG", "MCP", "LLM", "S2S", "TOOL", "MEM"][i]))].join("");
render(chrome, page({ accent, art, title: "Mani Prakash Reddy: AI/ML Engineer. Production agents, RAG & voice AI", tags: ["LangGraph", "MCP", "RAG"], variant: "og" }), join(ROOT, "public/images/og-default.jpg"));
console.log("✓ og-default");
rmSync(TMP, { recursive: true, force: true });
