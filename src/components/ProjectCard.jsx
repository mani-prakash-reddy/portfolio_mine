import PixelCard from "../blocks/Components/PixelCard/PixelCard";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";

function ProjectCard({ project }) {
	return (
		<div className="project-card">
			<PixelCard variant="blue" className="w-full h-full p-4">
				<div className="flex flex-col gap-2 items-start">
					<ShinyText
						text={project.title}
						disabled={false}
						speed={3}
						className="text-3xl font-bold text-left"
					/>
					<p className="text-sm text-gray-600 text-left">{project.description}</p>
					<a href={project.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline text-left">
						View Project
					</a>
				</div>
			</PixelCard>
		</div>
	);
}

export default ProjectCard;