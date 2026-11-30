// Shared frame for interactive widgets embedded in blog posts.
export default function WidgetShell({ title, hint, children, footer }) {
	return (
		<figure className="my-10 overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-b from-[#0d1424] to-[#0a0a0f] shadow-xl shadow-black/30">
			<div className="flex items-center justify-between gap-3 border-b border-gray-800 bg-black/30 px-4 py-2">
				<span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
					<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
					Interactive
				</span>
				<span className="truncate text-xs text-gray-400">{hint}</span>
			</div>
			<div className="p-4 sm:p-6">
				<p className="mb-4 text-base font-semibold text-white sm:text-lg">{title}</p>
				{children}
			</div>
			{footer && <figcaption className="border-t border-gray-800 px-4 py-3 text-xs leading-relaxed text-gray-400">{footer}</figcaption>}
		</figure>
	);
}

export function Slider({ label, value, onChange, min, max, step = 1, unit = "" }) {
	return (
		<label className="flex flex-col gap-1.5 text-sm">
			<span className="flex items-baseline justify-between text-gray-300">
				{label}
				<span className="font-semibold tabular-nums text-cyan-300">
					{value.toLocaleString()}
					{unit}
				</span>
			</span>
			<input
				type="range"
				min={min}
				max={max}
				step={step}
				value={value}
				onChange={(e) => onChange(Number(e.target.value))}
				className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-800 accent-cyan-400"
			/>
		</label>
	);
}
