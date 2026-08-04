import ProjectCard from "../components/ProjectCard.jsx";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import { useFetch } from "../hooks/useFetch";

function Projects() {
	const { data: projects, loading, error } = useFetch(
		`${import.meta.env.BASE_URL}data/projects/index.json`
	);

	const workProjects = projects?.filter((p) => !p.location.includes("Academic")) ?? [];
	const academicProjects = projects?.filter((p) => p.location.includes("Academic")) ?? [];

	return (
		<div className="flex flex-col gap-12 lg:gap-16 animate-in w-full">
			{/* Header Section */}
			<div className="flex flex-col items-center text-center gap-4">
				<BlurText
					text="My Projects"
					delay={100}
					animateBy="words"
					direction="top"
					className="text-[4rem] sm:text-[5rem] lg:text-[6rem] font-bold leading-none font-display tracking-tight"
				/>
				<div className="max-w-2xl mx-auto">
					<ShinyText
						text="A collection of my work in AI, Machine Learning, Multi-Agent Systems, and more."
						disabled={false}
						speed={3}
						className="text-lg sm:text-xl text-gray-400 font-medium tracking-wide"
					/>
				</div>
			</div>

			{loading && (
				<div className="flex items-center justify-center py-24 text-gray-500 text-lg">
					Loading projects...
				</div>
			)}

			{error && (
				<div className="flex items-center justify-center py-24 text-red-400">
					Failed to load projects data.
				</div>
			)}

			{!loading && !error && (
				<>
					{/* Work Experience Projects Grid */}
					<div className="flex flex-col gap-6">
						<div className="flex items-center gap-4">
							<h2 className="text-3xl sm:text-4xl font-bold font-display">Professional Work</h2>
							<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow"></div>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
							{workProjects.map((project, index) => (
								<ProjectCard key={index} project={project} />
							))}
						</div>
					</div>

					{/* Academic Research Projects Grid */}
					<div className="flex flex-col gap-6 mt-4">
						<div className="flex items-center gap-4">
							<h2 className="text-3xl sm:text-4xl font-bold font-display">Academic Research</h2>
							<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow"></div>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
							{academicProjects.map((project, index) => (
								<ProjectCard key={`acad-${index}`} project={project} />
							))}
						</div>
					</div>
				</>
			)}
		</div>
	);
}

export default Projects;
