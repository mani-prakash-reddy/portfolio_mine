function SectionHeading({ title, eyebrow, action, id }) {
	return (
		<div className="flex items-end justify-between gap-4" id={id}>
			<div className="flex items-center gap-4 flex-grow min-w-0">
				<div className="flex flex-col items-start gap-1 min-w-0">
					{eyebrow && (
						<span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400">
							{eyebrow}
						</span>
					)}
					<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white">
						{title}
					</h2>
				</div>
				<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow hidden sm:block self-end mb-3" />
			</div>
			{action}
		</div>
	);
}

export default SectionHeading;
