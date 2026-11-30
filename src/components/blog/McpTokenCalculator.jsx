import { useState } from "react";
import WidgetShell, { Slider } from "./WidgetShell";

const fmt = (n) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`);

export default function McpTokenCalculator() {
	const [tools, setTools] = useState(120);
	const [defTokens, setDefTokens] = useState(450);
	const [calls, setCalls] = useState(12);
	const [resultTokens, setResultTokens] = useState(3000);
	const [kept, setKept] = useState(10);

	// Direct tool calling: every definition is loaded up front, every call costs a request,
	// and every full result flows through the model.
	const direct = tools * defTokens + calls * (150 + resultTokens);
	// Code mode: a couple of small tool definitions, the model writes one script (~120 tokens
	// per step), and only the filtered slice of results comes back into context.
	const code = 1000 + calls * 120 + Math.round(calls * resultTokens * (kept / 100));
	const saved = Math.max(0, 1 - code / direct);

	const bars = [
		{ label: "Direct tool calls", value: direct, color: "from-rose-500 to-orange-400" },
		{ label: "Code mode", value: code, color: "from-cyan-500 to-emerald-400" },
	];
	const max = Math.max(direct, code);

	return (
		<WidgetShell
			title="Back-of-envelope MCP token calculator"
			hint="A model, not a benchmark"
			footer="A simplified model for building intuition: definitions are loaded once per task, results pass through the model in the direct case, and only a filtered fraction does in code mode. Real savings depend on the model, the tools and the task. Cloudflare and Anthropic report anything from about a third to over 98% on specific workloads.">
			<div className="grid gap-4 sm:grid-cols-2">
				<Slider label="Tools exposed by the server(s)" value={tools} onChange={setTools} min={5} max={2500} step={5} />
				<Slider label="Tokens per tool definition" value={defTokens} onChange={setDefTokens} min={50} max={1500} step={10} />
				<Slider label="Tool calls in the task" value={calls} onChange={setCalls} min={1} max={60} />
				<Slider label="Tokens per raw tool result" value={resultTokens} onChange={setResultTokens} min={100} max={20000} step={100} />
				<Slider label="Share of each result the code keeps" value={kept} onChange={setKept} min={1} max={100} unit="%" />
			</div>
			<div className="mt-6 flex flex-col gap-4" aria-live="polite">
				{bars.map((b) => (
					<div key={b.label}>
						<div className="mb-1.5 flex justify-between text-sm">
							<span className="text-gray-300">{b.label}</span>
							<span className="font-semibold tabular-nums text-white">{fmt(b.value)} tokens</span>
						</div>
						<div className="h-3 overflow-hidden rounded-full bg-gray-800">
							<div className={`h-full rounded-full bg-gradient-to-r ${b.color} transition-[width] duration-300`} style={{ width: `${Math.max(1.5, (b.value / max) * 100)}%` }} />
						</div>
					</div>
				))}
				<p className="text-sm text-emerald-300">
					Estimated saving: <span className="text-lg font-bold">{Math.round(saved * 100)}%</span>
					{saved < 0.2 && <span className="text-gray-400"> (small task or small server: direct tool calls are fine here)</span>}
				</p>
			</div>
		</WidgetShell>
	);
}
