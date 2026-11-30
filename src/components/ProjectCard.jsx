import { Link } from "react-router-dom";

const linkClass =
	"inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold group/link transition-colors";

const Arrow = () => (
	<span aria-hidden="true" className="transform group-hover/link:translate-x-1 transition-transform duration-300">
		→
	</span>
);

function ProjectCard({ project }) {
	const techStackArray = project.techStack ? project.techStack.split(",").map((t) => t.trim()) : [];
	const isInternalLink = project.link?.startsWith("/");

	const renderAction = () => {
		if (project.hasWriteup || project.writeup) {
			return (
				<Link to={`/project/${project.id}`} className={linkClass}>
					Read the case study <Arrow />
				</Link>
			);
		}
		if (isInternalLink) {
			return (
				<Link to={project.link} className={linkClass}>
					View project <Arrow />
				</Link>
			);
		}
		if (project.link) {
			return (
				<a href={project.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
					{project.link.includes("github.com") ? "View on GitHub" : project.link.includes("ieeexplore") ? "Read the paper" : "Visit project"} <Arrow />
					<span className="sr-only">(opens in a new tab)</span>
				</a>
			);
		}
		// No public link (e.g. government / client work)
		return (
			<span className="inline-flex items-center gap-2 text-gray-400 text-sm font-medium">
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
					<rect x="4" y="11" width="16" height="10" rx="2" />
					<path d="M8 11V7a4 4 0 0 1 8 0v4" />
				</svg>
				Private client project, details on request
			</span>
		);
	};

	return (
		<article className="surface-card group h-full flex flex-col p-6 sm:p-8 text-left hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-900/20">
			<div className="mb-4 flex flex-wrap items-center gap-2">
				<span className="inline-block px-3 py-1 rounded-full bg-cyan-900/30 border border-cyan-500/20 text-cyan-400 text-xs font-semibold tracking-wider uppercase">
					{project.location}
				</span>
				{project.published && (
					<span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold tracking-wider uppercase">
						Published
					</span>
				)}
			</div>

			<h3 className="text-xl sm:text-2xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors duration-300 font-display leading-snug">
				{project.title}
			</h3>

			<p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-6 flex-grow">{project.description}</p>

			<div className="mt-auto flex flex-col gap-5">
				<ul className="flex flex-wrap gap-2">
					{techStackArray.map((tech) => (
						<li
							key={tech}
							className="px-3 py-1 bg-black/50 border border-gray-700/50 rounded-lg text-gray-300 text-xs sm:text-sm font-medium hover:border-cyan-500/50 hover:text-cyan-100 transition-colors cursor-default">
							{tech}
						</li>
					))}
				</ul>
				<div className="h-px w-full bg-gradient-to-r from-gray-700/50 via-gray-700/20 to-transparent"></div>
				{renderAction()}
			</div>
		</article>
	);
}

export default ProjectCard;
