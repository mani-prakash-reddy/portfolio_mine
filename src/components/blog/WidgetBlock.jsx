import { lazy, Suspense } from "react";

const WIDGETS = {
	"rrf-playground": lazy(() => import("./RrfPlayground")),
	"rag-decision": lazy(() => import("./RagDecisionHelper")),
	"voice-latency": lazy(() => import("./VoiceLatencyBudget")),
	"mcp-token-calculator": lazy(() => import("./McpTokenCalculator")),
};

export default function WidgetBlock({ name }) {
	const Widget = WIDGETS[name];
	if (!Widget) return null;
	return (
		<Suspense fallback={<div className="my-10 h-64 animate-pulse rounded-2xl border border-gray-800 bg-gray-900/40" />}>
			<Widget />
		</Suspense>
	);
}
