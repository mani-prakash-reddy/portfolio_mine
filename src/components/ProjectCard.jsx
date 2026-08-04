// import PixelCard from "../blocks/Components/PixelCard/PixelCard";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import { Link } from "react-router-dom";

function ProjectCard({ project }) {
	const techStackArray = project.techStack ? project.techStack.split(',').map(t => t.trim()) : [];

	// Determine the action link: writeup → internal detail page; internal link → SPA nav; external → new tab
	const linkClass = "inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold group/link transition-colors cursor-pointer";
	const isInternalLink = project.link?.startsWith("/");

	const renderLink = () => {
		if (project.hasWriteup || project.writeup) {
			return (
				<Link to={`/project/${project.id}`} className={linkClass}>
					<ShinyText text="View Details" disabled={false} speed={3} className="text-base" />
					<span className="transform group-hover/link:translate-x-1 transition-transform duration-300">→</span>
				</Link>
			);
		}
		if (isInternalLink) {
			return (
				<Link to={project.link} className={linkClass}>
					<ShinyText text="View Project" disabled={false} speed={3} className="text-base" />
					<span className="transform group-hover/link:translate-x-1 transition-transform duration-300">→</span>
				</Link>
			);
		}
		return (
			<a href={project.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
				<ShinyText text="View Project" disabled={false} speed={3} className="text-base" />
				<span className="transform group-hover/link:translate-x-1 transition-transform duration-300">→</span>
			</a>
		);
	};

	return (
		<div className="group h-full block">
			{/* <PixelCard variant="blue" className="w-full h-full border border-gray-800 rounded-2xl hover:border-cyan-500/50 transition-colors duration-500 overflow-hidden shadow-lg shadow-black/50"> */}
				<div className="relative h-full flex flex-col p-6 sm:p-8 z-10 bg-gradient-to-br from-black/60 to-black/20 transition-all duration-500 pointer-events-none">
					
					{/* Location Badge */}
					<div className="mb-4">
						<span className="inline-block px-3 py-1 rounded-full bg-cyan-900/30 border border-cyan-500/20 text-cyan-400 text-xs font-semibold tracking-wider uppercase backdrop-blur-md">
							{project.location}
						</span>
					</div>

					{/* Project Title */}
					<h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors duration-300 pointer-events-auto">
						{project.title}
					</h3>
					
					{/* Project Description */}
					<p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-8 flex-grow pointer-events-auto">
						{project.description}
					</p>

					<div className="mt-auto space-y-6 pointer-events-auto">
						{/* Tech Stack Pills */}
						<div className="flex flex-wrap gap-2">
							{techStackArray.map((tech, i) => (
								<span key={i} className="px-3 py-1 bg-black/50 border border-gray-700/50 rounded-lg text-gray-300 text-xs sm:text-sm font-medium hover:border-cyan-500/50 hover:text-cyan-100 transition-colors cursor-default backdrop-blur-sm">
									{tech}
								</span>
							))}
						</div>

						<div className="h-px w-full bg-gradient-to-r from-gray-700/50 via-gray-700/20 to-transparent"></div>

						{renderLink()}
					</div>
				</div>
			{/* </PixelCard> */}
		</div>
	);
}

export default ProjectCard;
