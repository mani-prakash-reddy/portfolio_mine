import CountUp from "../blocks/TextAnimations/CountUp/CountUp";
import { useReducedMotion } from "../lib/motion";

function StatsStrip({ stats = [] }) {
	const reduced = useReducedMotion();
	if (!stats.length) return null;
	return (
		<section aria-label="Highlights" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
			{stats.map((stat) => (
				<div
					key={stat.label}
					className="surface-card flex flex-col items-center justify-center text-center p-5 sm:p-6 gap-1">
					<div className="flex items-baseline text-4xl sm:text-5xl font-bold text-cyan-400 font-display">
						{reduced ? stat.value : <CountUp from={0} to={stat.value} duration={2} />}
						<span>{stat.suffix}</span>
					</div>
					<span className="text-xs sm:text-sm text-gray-400 uppercase tracking-widest font-semibold">
						{stat.label}
					</span>
				</div>
			))}
		</section>
	);
}

export default StatsStrip;
