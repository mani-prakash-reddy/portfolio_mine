import { useState } from "react";
import WidgetShell, { Slider } from "./WidgetShell";

const STAGES = [
	{ key: "vad", label: "End-of-speech detection", color: "bg-sky-400" },
	{ key: "stt", label: "Speech-to-text (final)", color: "bg-cyan-400" },
	{ key: "llm", label: "LLM first token", color: "bg-violet-400" },
	{ key: "tts", label: "Text-to-speech first audio", color: "bg-pink-400" },
	{ key: "net", label: "Network and telephony", color: "bg-amber-400" },
];

export default function VoiceLatencyBudget() {
	const [mode, setMode] = useState("cascaded");
	const [v, setV] = useState({ vad: 300, stt: 200, llm: 450, tts: 150, net: 120 });
	const [s2s, setS2s] = useState(450);
	const [target, setTarget] = useState(1000);
	const set = (key) => (val) => setV((p) => ({ ...p, [key]: val }));

	const parts = mode === "cascaded" ? STAGES.map((s) => ({ ...s, ms: v[s.key] })) : [
		{ key: "vad", label: "End-of-speech detection", color: "bg-sky-400", ms: v.vad },
		{ key: "s2s", label: "Speech-to-speech model (first audio)", color: "bg-violet-400", ms: s2s },
		{ key: "net", label: "Network and telephony", color: "bg-amber-400", ms: v.net },
	];
	const total = parts.reduce((a, p) => a + p.ms, 0);
	const over = total > target;

	return (
		<WidgetShell
			title="Voice agent latency budget"
			hint="Illustrative numbers, set your own"
			footer="The default values are placeholders, not measurements: replace them with what you measure on your own stack. Latency in a cascade is the sum of its stages, which is why the slowest one (often the LLM) dominates.">
			<div className="mb-5 inline-flex rounded-lg border border-gray-700 p-0.5 text-sm" role="group" aria-label="Architecture">
				{[["cascaded", "STT → LLM → TTS"], ["s2s", "Speech-to-speech"]].map(([id, label]) => (
					<button key={id} type="button" onClick={() => setMode(id)} aria-pressed={mode === id} className={`rounded-md px-3 py-1.5 transition-colors ${mode === id ? "bg-cyan-400 font-semibold text-black" : "text-gray-300 hover:text-white"}`}>
						{label}
					</button>
				))}
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<Slider label="End-of-speech detection" value={v.vad} onChange={set("vad")} min={50} max={1000} step={10} unit=" ms" />
				{mode === "cascaded" ? (
					<>
						<Slider label="Speech-to-text (final)" value={v.stt} onChange={set("stt")} min={50} max={1500} step={10} unit=" ms" />
						<Slider label="LLM first token" value={v.llm} onChange={set("llm")} min={100} max={2500} step={10} unit=" ms" />
						<Slider label="Text-to-speech first audio" value={v.tts} onChange={set("tts")} min={50} max={800} step={10} unit=" ms" />
					</>
				) : (
					<Slider label="Speech-to-speech first audio" value={s2s} onChange={setS2s} min={100} max={2000} step={10} unit=" ms" />
				)}
				<Slider label="Network and telephony" value={v.net} onChange={set("net")} min={20} max={600} step={10} unit=" ms" />
				<Slider label="Your target response time" value={target} onChange={setTarget} min={300} max={2500} step={50} unit=" ms" />
			</div>

			<div className="mt-6" aria-live="polite">
				<div className="mb-2 flex items-baseline justify-between">
					<span className="text-sm text-gray-400">Total time from user stops speaking to first audio</span>
					<span className={`text-2xl font-bold tabular-nums ${over ? "text-rose-400" : "text-emerald-400"}`}>{total.toLocaleString()} ms</span>
				</div>
				<div className="relative h-5 overflow-hidden rounded-full bg-gray-800">
					<div className="flex h-full" style={{ width: `${Math.min(100, (total / Math.max(total, target * 1.25)) * 100)}%` }}>
						{parts.map((p) => (
							<div key={p.key} className={`${p.color} h-full opacity-80`} style={{ width: `${(p.ms / total) * 100}%` }} title={`${p.label}: ${p.ms} ms`} />
						))}
					</div>
					<div className="absolute top-0 h-full w-0.5 bg-white" style={{ left: `${(target / Math.max(total, target * 1.25)) * 100}%` }} />
				</div>
				<ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
					{parts.map((p) => (
						<li key={p.key} className="flex items-center gap-1.5">
							<span className={`h-2 w-2 rounded-full ${p.color}`} />
							{p.label}: <span className="tabular-nums text-gray-200">{p.ms} ms</span>
						</li>
					))}
				</ul>
				<p className={`mt-3 text-sm ${over ? "text-rose-300" : "text-emerald-300"}`}>
					{over ? `${total - target} ms over budget. The largest stage is ${[...parts].sort((a, b) => b.ms - a.ms)[0].label.toLowerCase()}.` : `${target - total} ms of headroom.`}
				</p>
			</div>
		</WidgetShell>
	);
}
