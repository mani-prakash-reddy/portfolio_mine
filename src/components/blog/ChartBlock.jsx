import { useEffect, useRef, useState } from "react";

/**
 * Horizontal bar chart drawn with plain HTML (no chart library).
 * Spec comes from a ```chart fenced block containing JSON:
 * { "title": "", "subtitle": "", "scale": "linear" | "log", "max": 100,
 *   "data": [{ "label": "", "value": 5.7, "display": "5.7%" }],
 *   "source": "Name", "sourceUrl": "https://..", "note": "" }
 */
const ChartBlock = ({ spec }) => {
	const ref = useRef(null);
	const [shown, setShown] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.3 });
		io.observe(el);
		return () => io.disconnect();
	}, []);

	const { title, subtitle, data = [], scale = "linear", source, sourceUrl, note, max } = spec;
	const values = data.map((d) => d.value);
	const top = max ?? Math.max(...values);
	const floor = Math.min(...values) / 10;

	const widthFor = (v) => {
		if (scale === "log") {
			const lo = Math.log10(floor);
			const hi = Math.log10(top);
			return Math.max(3, ((Math.log10(v) - lo) / (hi - lo)) * 100);
		}
		return Math.max(2, (v / top) * 100);
	};

	return (
		<figure ref={ref} className="my-10 overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-b from-[#0d1424] to-[#0a0a0f] p-5 sm:p-7 shadow-xl shadow-black/30">
			{title && (
				<figcaption className="mb-6">
					<p className="text-base font-semibold text-white sm:text-lg">{title}</p>
					{subtitle && <p className="mt-1 text-sm text-gray-400">{subtitle}</p>}
				</figcaption>
			)}
			<ul className="flex flex-col gap-4" aria-hidden="true">
				{data.map((d, i) => (
					<li key={d.label}>
						<div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
							<span className="text-gray-300">{d.label}</span>
							<span className="font-semibold tabular-nums text-cyan-300">{d.display ?? d.value}</span>
						</div>
						<div className="h-3 overflow-hidden rounded-full bg-gray-800/80">
							<div
								className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-[width] duration-1000 ease-out"
								style={{ width: shown ? `${widthFor(d.value)}%` : "0%", transitionDelay: `${i * 120}ms`, opacity: 1 - i * 0.06 }}
							/>
						</div>
					</li>
				))}
			</ul>
			{/* Same data as a table for screen readers (and as the no-JS fallback in prerendered HTML) */}
			<table className="sr-only">
				<caption>{title}</caption>
				<tbody>
					{data.map((d) => (
						<tr key={d.label}>
							<th scope="row">{d.label}</th>
							<td>{d.display ?? d.value}</td>
						</tr>
					))}
				</tbody>
			</table>
			{(source || note || scale === "log") && (
				<p className="mt-5 text-xs leading-relaxed text-gray-400">
					{scale === "log" && <span>Bars use a logarithmic scale. </span>}
					{note && <span>{note} </span>}
					{source && (
						<span>
							Source:{" "}
							{sourceUrl ? (
								<a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400/80 underline underline-offset-2 hover:text-cyan-300">
									{source}
								</a>
							) : (
								source
							)}
							.
						</span>
					)}
				</p>
			)}
		</figure>
	);
};

export default ChartBlock;
