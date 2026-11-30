import { useState } from "react";
import WidgetShell from "./WidgetShell";

const SYMPTOMS = [
	{ id: "exact", label: "Exact terms matter (codes, names, acronyms)", step: "Add hybrid search (BM25 + vectors, fused with RRF)", why: "Embeddings blur exact strings; keyword search catches them.", order: 2 },
	{ id: "ranking", label: "The right passage is retrieved, but not near the top", step: "Add a reranker on the top 50–100 candidates", why: "A cross-encoder reads question and passage together, so it orders far better than raw similarity.", order: 3 },
	{ id: "context", label: "Chunks make no sense without their document", step: "Chunk by structure and add context to each chunk", why: "Contextual retrieval and parent-child retrieval restore what slicing removed.", order: 4 },
	{ id: "confident", label: "It answers confidently from irrelevant text", step: "Add a relevance threshold so it can say “I don't know”", why: "Use the reranker score as a gate, and escalate instead of guessing.", order: 5 },
	{ id: "fresh", label: "Documents change daily", step: "Prefer incremental indexing", why: "If you later add a graph, pick a method that supports incremental updates, because full re-extraction gets expensive.", order: 6 },
	{ id: "permissions", label: "I need exact deletion or per-user permissions", step: "Enforce permissions as metadata filters at retrieval time", why: "Filters are simple and auditable. Deleting facts from a graph index is much harder, so write this requirement down before choosing a graph method.", order: 6 },
	{ id: "multihop", label: "Questions chain facts across documents (multi-hop)", step: "Try graph RAG: LightRAG as a cheap baseline, HippoRAG 2 if multi-hop recall is the main failure", why: "Graph traversal connects facts that no single chunk contains. Expect higher indexing cost and more moving parts.", order: 7 },
	{ id: "global", label: "People ask corpus-wide questions (“what are the main themes?”)", step: "Try GraphRAG-style community summaries, or LazyGraphRAG to defer the cost", why: "No top-k set of chunks can represent a whole corpus; summaries over graph communities can.", order: 7 },
	{ id: "multistep", label: "One lookup is not enough: questions need several steps", step: "Route to an agentic loop (plan, retrieve, grade, retry) with a step cap", why: "Keep simple questions on the fast path and only pay the latency for the hard ones.", order: 8 },
];

export default function RagDecisionHelper() {
	const [picked, setPicked] = useState([]);
	const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

	const steps = SYMPTOMS.filter((s) => picked.includes(s.id)).sort((a, b) => a.order - b.order);

	return (
		<WidgetShell
			title="Which RAG upgrade should you try next?"
			hint="Tick what you're seeing"
			footer="A rule-of-thumb guide based on the order of operations in this post, not a benchmark. Always re-measure on your own golden set after each change.">
			<fieldset>
				<legend className="sr-only">Symptoms in your current RAG system</legend>
				<div className="grid gap-2 sm:grid-cols-2">
					{SYMPTOMS.map((s) => {
						const on = picked.includes(s.id);
						return (
							<label key={s.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${on ? "border-cyan-400/60 bg-cyan-400/10 text-white" : "border-gray-800 bg-black/30 text-gray-300 hover:border-gray-600"}`}>
								<input type="checkbox" checked={on} onChange={() => toggle(s.id)} className="mt-0.5 h-4 w-4 accent-cyan-400" />
								<span>{s.label}</span>
							</label>
						);
					})}
				</div>
			</fieldset>

			<div className="mt-5 rounded-xl border border-gray-800 bg-black/30 p-4" aria-live="polite">
				<p className="mb-3 text-sm font-semibold text-cyan-300">Suggested order</p>
				<ol className="flex flex-col gap-3 text-sm">
					<li className="flex gap-3">
						<span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-cyan-400/15 text-xs font-bold text-cyan-300">1</span>
						<div>
							<p className="font-medium text-white">Build a golden set and measure the baseline</p>
							<p className="text-gray-400">Real questions with labelled evidence. Without it, every change below is a guess.</p>
						</div>
					</li>
					{steps.map((s, i) => (
						<li key={s.id} className="flex gap-3">
							<span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-cyan-400/15 text-xs font-bold text-cyan-300">{i + 2}</span>
							<div>
								<p className="font-medium text-white">{s.step}</p>
								<p className="text-gray-400">{s.why}</p>
							</div>
						</li>
					))}
				</ol>
				{steps.length === 0 && <p className="mt-3 text-sm text-gray-400">Tick the symptoms you see and the plan will build itself.</p>}
			</div>
		</WidgetShell>
	);
}
