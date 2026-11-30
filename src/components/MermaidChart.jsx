import { useEffect, useRef, useState, useId, useCallback } from "react";

// Mermaid is large, so it is imported once, on demand, and configured once.
let mermaidPromise;
function loadMermaid() {
	if (!mermaidPromise) {
		mermaidPromise = import("mermaid").then((m) => {
			const mermaid = m.default;
			mermaid.initialize({
				startOnLoad: false,
				securityLevel: "strict",
				theme: "base",
				fontFamily: 'Inter, ui-sans-serif, system-ui, "Segoe UI", sans-serif',
				// SVG text labels (not HTML foreignObject): sizing then uses getBBox, which CSS scaling can't skew
				htmlLabels: false,
				flowchart: { curve: "basis", htmlLabels: false, padding: 14, nodeSpacing: 40, rankSpacing: 48, useMaxWidth: false },
				sequence: { actorMargin: 50, messageMargin: 34, mirrorActors: false, wrap: false, useMaxWidth: false, width: 150, height: 46 },
				themeVariables: {
					darkMode: true,
					background: "#0a0a0f",
					fontSize: "15px",
					// nodes
					primaryColor: "#0f1b2d",
					primaryTextColor: "#e5e7eb",
					primaryBorderColor: "#22d3ee",
					mainBkg: "#0f1b2d",
					nodeBorder: "#22d3ee",
					secondaryColor: "#1a1330",
					secondaryBorderColor: "#a78bfa",
					secondaryTextColor: "#e5e7eb",
					tertiaryColor: "#0d1f1a",
					tertiaryBorderColor: "#34d399",
					tertiaryTextColor: "#e5e7eb",
					// edges and labels
					lineColor: "#7dd3fc",
					textColor: "#e5e7eb",
					edgeLabelBackground: "#0a0a0f",
					clusterBkg: "#0b1220",
					clusterBorder: "#334155",
					titleColor: "#f8fafc",
					// sequence diagrams
					actorBkg: "#0f1b2d",
					actorBorder: "#22d3ee",
					actorTextColor: "#e5e7eb",
					actorLineColor: "#475569",
					signalColor: "#94a3b8",
					signalTextColor: "#e5e7eb",
					labelBoxBkgColor: "#0f1b2d",
					labelBoxBorderColor: "#22d3ee",
					labelTextColor: "#e5e7eb",
					loopTextColor: "#e5e7eb",
					noteBkgColor: "#1e293b",
					noteTextColor: "#e5e7eb",
					noteBorderColor: "#475569",
					activationBkgColor: "#164e63",
					activationBorderColor: "#22d3ee",
					sequenceNumberColor: "#0a0a0f",
				},
			});
			return mermaid;
		});
	}
	return mermaidPromise;
}

/**
 * Mermaid sometimes computes a viewBox that is offset from the drawn content, which
 * clips the diagram and leaves empty margins. Re-fit it from the real bounding box.
 */
function fitSvg(root) {
	const svg = root?.querySelector("svg");
	if (!svg) return;
	try {
		// Sequence diagrams: Mermaid can leave lifelines running far below the last message.
		// Trim them to the lowest message/note and recolour them (theme variable is ignored).
		// Lifelines are the long vertical lines (their class name varies between Mermaid versions).
		const lifelines = Array.from(svg.querySelectorAll("line")).filter(
			(l) => l.getAttribute("x1") === l.getAttribute("x2") && Number(l.getAttribute("y2")) - Number(l.getAttribute("y1")) > 60 && !l.closest('[class*="loop"]'),
		);
		if (lifelines.length) {
			let maxY = 0;
			svg.querySelectorAll('[class*="messageLine"], [class*="messageText"], [class*="note"], [class*="loopLine"], [class*="labelBox"]').forEach((el) => {
				try {
					const b = el.getBBox();
					maxY = Math.max(maxY, b.y + b.height);
				} catch {
					/* skip elements that can't be measured */
				}
			});
			lifelines.forEach((l) => {
				if (maxY) l.setAttribute("y2", String(maxY + 24));
				l.style.setProperty("stroke", "#334155", "important");
			});
		}
		const bb = svg.getBBox();
		if (!bb.width || !bb.height) return;
		const pad = 16;
		const w = bb.width + pad * 2;
		const h = bb.height + pad * 2;
		svg.setAttribute("viewBox", `${bb.x - pad} ${bb.y - pad} ${w} ${h}`);
		svg.setAttribute("width", String(w));
		svg.setAttribute("height", String(h));
		svg.style.removeProperty("max-width");
	} catch {
		/* getBBox throws if the element is not rendered yet; keep Mermaid's viewBox */
	}
}

const Icon = ({ d, size = 16 }) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
		<path d={d} />
	</svg>
);
const ICONS = {
	expand: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
	close: "M18 6 6 18M6 6l12 12",
	code: "m16 18 6-6-6-6M8 6l-6 6 6 6",
	plus: "M12 5v14M5 12h14",
	minus: "M5 12h14",
	reset: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
};

const ToolButton = ({ label, onClick, icon, active }) => (
	<button
		type="button"
		onClick={onClick}
		aria-label={label}
		title={label}
		aria-pressed={active}
		className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
			active ? "border-cyan-400/60 bg-cyan-400/10 text-cyan-300" : "border-gray-700 text-gray-400 hover:border-cyan-500/50 hover:text-cyan-300"
		}`}>
		<Icon d={ICONS[icon]} size={14} />
		<span className="hidden sm:inline">{label}</span>
	</button>
);

/**
 * Renders a Mermaid diagram in a themed card: lazy (only when scrolled near), with a
 * skeleton while loading, fullscreen + zoom, a view-source toggle, a caption, and a
 * readable fallback (the source) if the diagram fails to render.
 */
const MermaidChart = ({ chart, title }) => {
	const reactId = useId().replace(/[^a-zA-Z0-9]/g, "");
	const wrapperRef = useRef(null);
	const svgBoxRef = useRef(null);
	const fullBoxRef = useRef(null);
	const dialogRef = useRef(null);
	const openerRef = useRef(null);
	const [svg, setSvg] = useState("");
	const [status, setStatus] = useState("idle"); // idle | loading | ready | error
	const [showSource, setShowSource] = useState(false);
	const [fullscreen, setFullscreen] = useState(false);
	const [zoom, setZoom] = useState(1);

	// Start rendering when the card approaches the viewport
	useEffect(() => {
		const el = wrapperRef.current;
		if (!el || status !== "idle") return;
		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					setStatus("loading");
					io.disconnect();
				}
			},
			{ rootMargin: "300px" },
		);
		io.observe(el);
		return () => io.disconnect();
	}, [status]);

	useEffect(() => {
		if (status !== "loading") return;
		let cancelled = false;
		// Wait for web fonts first: mermaid measures text to size nodes, and measuring with a
		// fallback font gives boxes (and a viewBox) that are too small once Inter loads.
		Promise.all([loadMermaid(), document.fonts?.ready ?? Promise.resolve()])
			.then(([mermaid]) => mermaid.render(`mmd-${reactId}`, chart))
			.then(({ svg: out }) => {
				if (cancelled) return;
				setSvg(out);
				setStatus("ready");
			})
			.catch((err) => {
				console.error("Mermaid render failed", err);
				if (!cancelled) setStatus("error");
			});
		return () => {
			cancelled = true;
		};
	}, [status, chart, reactId]);

	useEffect(() => {
		if (status === "ready" && !showSource) fitSvg(svgBoxRef.current);
	}, [status, showSource, svg]);

	useEffect(() => {
		if (fullscreen) fitSvg(fullBoxRef.current);
	}, [fullscreen, svg]);

	const close = useCallback(() => {
		setFullscreen(false);
		setZoom(1);
	}, []);

	useEffect(() => {
		if (!fullscreen) return;
		openerRef.current = document.activeElement;
		dialogRef.current?.focus();
		const onKey = (e) => {
			if (e.key === "Escape") return close();
			if (e.key !== "Tab") return;
			// keep keyboard focus inside the dialog
			const f = dialogRef.current?.querySelectorAll("button");
			if (!f?.length) return;
			if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
			else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
		};
		document.addEventListener("keydown", onKey);
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = prev;
			openerRef.current?.focus?.();
		};
	}, [fullscreen, close]);

	return (
		<figure ref={wrapperRef} className="mermaid-figure my-10 overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-b from-[#0d1424] to-[#0a0a0f] shadow-xl shadow-black/30">
			<style>{`
				.mermaid-svg svg { max-width: 100% !important; height: auto !important; margin: 0 auto; display: block; overflow: visible; }
				.mermaid-svg .edgeLabel rect { fill: #0a0a0f !important; opacity: 1 !important; }
				.mermaid-svg .actor-line { stroke: #334155 !important; stroke-width: 1.5px !important; }
				.mermaid-svg .messageLine0, .mermaid-svg .messageLine1 { stroke-width: 1.8px; }
				.mermaid-svg text, .mermaid-svg .nodeLabel, .mermaid-svg .label text { fill: #e5e7eb; }
				.mermaid-svg .node rect, .mermaid-svg .node polygon, .mermaid-svg .node circle { filter: drop-shadow(0 0 6px rgba(34, 211, 238, 0.12)); }
			`}</style>

			<div className="flex items-center justify-between gap-3 border-b border-gray-800 bg-black/30 px-4 py-2">
				<span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
					<span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
					Diagram
				</span>
				<div className="flex items-center gap-2">
					<ToolButton label="Source" icon="code" active={showSource} onClick={() => setShowSource((s) => !s)} />
					<ToolButton label="Fullscreen" icon="expand" onClick={() => setFullscreen(true)} />
				</div>
			</div>

			<div className="px-3 py-6 sm:px-6" role="img" aria-label={title || "Diagram"}>
				{status === "error" || showSource ? (
					<div>
						{status === "error" && (
							<p className="mb-3 text-sm text-amber-300">The diagram couldn't be rendered, so here is its source:</p>
						)}
						<pre className="overflow-x-auto rounded-lg bg-black/50 p-4 text-sm text-gray-300"><code>{chart}</code></pre>
					</div>
				) : status === "ready" ? (
					<div ref={svgBoxRef} className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />
				) : (
					<div className="mx-auto flex h-48 max-w-xl animate-pulse flex-col justify-center gap-4">
						<span className="sr-only">Loading diagram…</span>
						<div className="mx-auto h-10 w-2/3 rounded-lg bg-gray-800/70" />
						<div className="mx-auto h-10 w-1/2 rounded-lg bg-gray-800/50" />
						<div className="mx-auto h-10 w-3/4 rounded-lg bg-gray-800/40" />
					</div>
				)}
			</div>

			{title && <figcaption className="border-t border-gray-800 px-4 py-3 text-center text-sm text-gray-400">{title}</figcaption>}

			{fullscreen && (
				<div ref={dialogRef} tabIndex={-1} className="fixed inset-0 z-[10000] flex flex-col bg-black/95 outline-none backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title || "Diagram"}>
					<div className="flex items-center justify-between gap-3 border-b border-gray-800 px-4 py-3">
						<span className="truncate text-sm text-gray-300">{title || "Diagram"}</span>
						<div className="flex items-center gap-2">
							<ToolButton label="Zoom out" icon="minus" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} />
							<span className="w-12 text-center text-xs tabular-nums text-gray-400">{Math.round(zoom * 100)}%</span>
							<ToolButton label="Zoom in" icon="plus" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} />
							<ToolButton label="Reset" icon="reset" onClick={() => setZoom(1)} />
							<ToolButton label="Close" icon="close" onClick={close} />
						</div>
					</div>
					<div className="flex-1 overflow-auto p-6" onClick={(e) => e.target === e.currentTarget && close()}>
						<div ref={fullBoxRef} className="mermaid-svg mx-auto origin-top transition-transform" style={{ width: `${zoom * 100}%`, maxWidth: zoom <= 1 ? "1200px" : "none" }} dangerouslySetInnerHTML={{ __html: svg }} />
					</div>
				</div>
			)}
		</figure>
	);
};

export default MermaidChart;
