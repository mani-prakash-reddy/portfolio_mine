import RichText from "./RichText";

function ExperienceTimeline({ experiences = [] }) {
	return (
		<ol className="relative flex flex-col gap-8 sm:gap-10 sm:pl-10">
			{/* Vertical rail */}
			<div
				aria-hidden="true"
				className="hidden sm:block absolute left-[11px] top-3 bottom-3 w-px bg-gradient-to-b from-cyan-400/70 via-gray-700 to-transparent"
			/>
			{experiences.map((exp) => (
				<li key={`${exp.company}-${exp.duration}`} className="relative">
					{/* Rail node */}
					<span
						aria-hidden="true"
						className={`hidden sm:flex absolute -left-10 top-7 h-6 w-6 items-center justify-center rounded-full border ${
							exp.current ? "border-cyan-400 bg-cyan-400/20" : "border-gray-600 bg-gray-800"
						}`}>
						<span className={`h-2 w-2 rounded-full ${exp.current ? "bg-cyan-400 animate-pulse" : "bg-gray-500"}`} />
					</span>

					<article className="surface-card p-5 sm:p-8 flex flex-col gap-5 text-left">
						<header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
							<div className="flex flex-col gap-1">
								<h3 className="text-xl sm:text-2xl font-bold text-white font-display">{exp.title}</h3>
								<a
									href={exp.link}
									target="_blank"
									rel="noopener noreferrer"
									className="text-lg font-semibold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1.5 w-max">
									{exp.company}
									<span aria-hidden="true" className="text-sm">↗</span>
									<span className="sr-only">(opens in a new tab)</span>
								</a>
							</div>
							<div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 sm:gap-1 flex-wrap">
								<span className="px-3 py-1 rounded-full text-sm border border-gray-700 bg-gray-800/50 text-gray-200 whitespace-nowrap">
									{exp.duration}
								</span>
								{exp.current && (
									<span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cyan-300 bg-cyan-500/10 border border-cyan-500/30">
										Current
									</span>
								)}
								<span className="text-sm text-gray-400">{exp.location}</span>
							</div>
						</header>

						{exp.summary && <p className="text-gray-300 leading-relaxed">{exp.summary}</p>}

						<ul className="flex flex-col gap-3">
							{exp.highlights?.map((h, i) => (
								<li key={i} className="flex gap-3 text-gray-400 leading-relaxed">
									<span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-cyan-400/80" />
									<RichText text={h} />
								</li>
							))}
						</ul>

						<div className="flex flex-wrap gap-2 pt-1">
							{exp.techStack?.split(",").map((t) => (
								<span
									key={t}
									className="px-3 py-1 bg-black/50 border border-gray-700/50 rounded-lg text-gray-300 text-xs sm:text-sm font-medium">
									{t.trim()}
								</span>
							))}
						</div>
					</article>
				</li>
			))}
		</ol>
	);
}

export default ExperienceTimeline;
