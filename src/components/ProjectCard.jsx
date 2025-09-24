import PixelCard from "../blocks/Components/PixelCard/PixelCard";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import VariableProximity from "../blocks/TextAnimations/VariableProximity/VariableProximity";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import { useRef } from "react";
import "./ProjectCard.module.css";

function ProjectCard({ project }) {
	const containerRef = useRef(null);

	return (
		<div className="project-card">
			<PixelCard variant="blue" className="w-full h-full p-4">
				<div className="flex flex-col gap-2 items-start h-full">
					{/* Project Title */}
					<ShinyText
						text={project.title}
						disabled={false}
						speed={3}
						className="text-3xl font-bold text-left"
					/>
					{/* Project Description */}
					<div ref={containerRef} className="m-2 text-left text-xl flex-grow">
						<VariableProximity
							label={project.description}
							className={"variable-proximity-demo"}
							fromFontVariationSettings="'wght' 400, 'opsz' 9"
							toFontVariationSettings="'wght' 1000, 'opsz' 40"
							containerRef={containerRef}
							radius={100}
							falloff="linear"
						/>
					</div>
					{/* Tech Stack */}
					<div className="text-left text-xl font-bold">Tech Stack</div>
					<GradientText
						colors={["#3E5151", "#DECBA4", "#3E5151", "#DECBA4", "#3E5151"]}
						animationSpeed={3}
						showBorder={false}
						className="items-start text-left text-xl font-medium">
						{project.techStack}
					</GradientText>
					{/* Project Location */}
					<div className="text-left text-xl font-bold">Project Location: {project.location}</div>

					{/* View Project Button Container */}
					<div className="view-project-container mt-auto pt-2 w-full">
						<ShinyText
							text="View Project"
							disabled={false}
							speed={3}
							asButton={true}
							className="text-blue-400 hover:text-blue-300 text-left"
							onClick={() => window.open(project.link, "_blank", "noopener noreferrer")}
						/>
					</div>
				</div>
			</PixelCard>
		</div>
	);
}

export default ProjectCard;
