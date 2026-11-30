import { useState } from "react";
import WidgetShell, { Slider } from "./WidgetShell";

const DOCS = {
	A: "Claims form guide",
	B: "Waiting periods",
	C: "Error E-4021 reference",
	D: "Pricing FAQ",
	E: "Plan comparison",
	F: "Refund policy",
};

function move(list, i, dir) {
	const j = i + dir;
	if (j < 0 || j >= list.length) return list;
	const next = [...list];
	[next[i], next[j]] = [next[j], next[i]];
	return next;
}

function RankList({ title, subtitle, list, onChange }) {
	return (
		<div className="rounded-xl border border-gray-800 bg-black/30 p-3">
			<p className="text-sm font-semibold text-white">{title}</p>
			<p className="mb-3 text-xs text-gray-400">{subtitle}</p>
			<ol className="flex flex-col gap-1.5">
				{list.map((id, i) => (
					<li key={id} className="flex items-center gap-2 rounded-lg border border-gray-800 bg-gray-900/50 px-2.5 py-1.5 text-sm">
						<span className="w-5 text-xs tabular-nums text-gray-400">{i + 1}</span>
						<span className="flex-1 truncate text-gray-200">{DOCS[id]}</span>
						<button type="button" aria-label={`Move ${DOCS[id]} up`} disabled={i === 0} onClick={() => onChange(move(list, i, -1))} className="rounded px-1.5 text-gray-400 hover:text-cyan-300 disabled:opacity-25">▲</button>
						<button type="button" aria-label={`Move ${DOCS[id]} down`} disabled={i === list.length - 1} onClick={() => onChange(move(list, i, 1))} className="rounded px-1.5 text-gray-400 hover:text-cyan-300 disabled:opacity-25">▼</button>
					</li>
				))}
			</ol>
		</div>
	);
}

export default function RrfPlayground() {
	const [bm25, setBm25] = useState(["C", "A", "B", "D", "E", "F"]);
	const [vec, setVec] = useState(["E", "B", "A", "F", "D", "C"]);
	const [k, setK] = useState(60);

	const rows = Object.keys(DOCS)
		.map((id) => {
			const r1 = bm25.indexOf(id) + 1;
			const r2 = vec.indexOf(id) + 1;
			return { id, r1, r2, score: 1 / (k + r1) + 1 / (k + r2) };
		})
		.sort((a, b) => b.score - a.score);
	const best = rows[0].score;

	return (
		<WidgetShell
			title="Reciprocal Rank Fusion playground"
			hint="Reorder the lists, move k"
			footer={<>Each document scores <code className="text-cyan-300">1/(k + rank)</code> in every list it appears in; the scores are added. Small k rewards being first in any list, large k flattens the difference between ranks and rewards agreement across lists. The original paper used k = 60.</>}>
			<p className="mb-4 text-sm text-gray-400">
				Query: <span className="font-mono text-gray-200">"error E-4021 on claim submission"</span>. Keyword search likes the exact error code; vector search likes the semantically similar guides. Drag them apart or together and watch the fused order.
			</p>
			<div className="grid gap-3 sm:grid-cols-2">
				<RankList title="Keyword (BM25)" subtitle="exact-term match" list={bm25} onChange={setBm25} />
				<RankList title="Vector search" subtitle="semantic match" list={vec} onChange={setVec} />
			</div>
			<div className="mt-5">
				<Slider label="k (smoothing constant)" value={k} onChange={setK} min={1} max={120} />
			</div>
			<div className="mt-5 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3" aria-live="polite">
				<p className="mb-2 text-sm font-semibold text-cyan-300">Fused ranking</p>
				<ol className="flex flex-col gap-1.5">
					{rows.map((r, i) => (
						<li key={r.id} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-2 text-sm">
							<span className="tabular-nums text-gray-400">{i + 1}</span>
							<div>
								<div className="flex justify-between gap-2 text-gray-200">
									<span className="truncate">{DOCS[r.id]}</span>
									<span className="text-xs text-gray-400">BM25 #{r.r1} · vector #{r.r2}</span>
								</div>
								<div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-800">
									<div className="h-full rounded-full bg-gradient-to-r from-[#6e7a8a] via-[#b4bdc9] to-[#f1f4f7] transition-[width] duration-300" style={{ width: `${(r.score / best) * 100}%` }} />
								</div>
							</div>
							<span className="font-mono text-xs tabular-nums text-cyan-300">{r.score.toFixed(4)}</span>
						</li>
					))}
				</ol>
			</div>
		</WidgetShell>
	);
}
