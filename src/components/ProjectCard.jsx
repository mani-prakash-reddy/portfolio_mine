import PixelCard from "../blocks/Components/PixelCard/PixelCard";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrollVelocity from "../blocks/TextAnimations/ScrollVelocity/ScrollVelocity";

function ProjectCard({ project }) {
	return (
		<div className="project-card">
			<PixelCard variant="blue" className="w-full h-full p-4">
				<div className="flex flex-col gap-2 items-start">
					{/* Project Title */}
					<ShinyText
						text={project.title}
						disabled={false}
						speed={3}
						className="text-3xl font-bold text-left"
					/>
					{/* Project Description */}
					<p className="text-sm text-left line-clamp-4">
						{project.description}
					</p>
					{/* Tech Stack */}
					<ScrollVelocity
						texts={[project.techStack]}
						velocity={80}
						className="text-xl"
					/>
					{/* Project Link */}
					<a
						href={project.link}
						target="_blank"
						rel="noopener noreferrer"
						className="text-blue-500 hover:underline text-left">
						View Project
					</a>
				</div>
			</PixelCard>
		</div>
	);
}

export default ProjectCard;