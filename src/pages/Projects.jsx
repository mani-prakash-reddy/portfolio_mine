import ProjectCard from "../components/ProjectCard.jsx";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import SectionHeading from "../components/SectionHeading.jsx";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../seo/useSeo";
import { projectsMeta } from "../seo/meta";

function Projects() {
	const { data: projects, loading, error } = useFetch(
		`${import.meta.env.BASE_URL}data/projects/index.json`
	);

	useSeo(projectsMeta(projects ?? []));

	const workProjects = projects?.filter((p) => p.category === "work") ?? [];
	const academicProjects = projects?.filter((p) => p.category === "academic") ?? [];

	return (
		<div className="flex flex-col gap-12 lg:gap-16 animate-in w-full">
			{/* Header Section */}
			<div className="flex flex-col items-center text-center gap-4">
				<h1 className="contents">
				<BlurText
					as="span"
					text="My Projects"
					delay={100}
					animateBy="words"
					direction="top"
					className="text-[4rem] sm:text-[5rem] lg:text-[6rem] font-bold leading-none font-display tracking-tight"
				/>
				</h1>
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
				<div className="flex items-center justify-center py-24 text-gray-400 text-lg">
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
						<SectionHeading eyebrow="Industry" title="Professional Work" />
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
							{workProjects.map((project) => (
								<ProjectCard key={project.id} project={project} />
							))}
						</div>
					</div>

					{/* Academic Research Projects Grid */}
					<div className="flex flex-col gap-6 mt-4">
						<SectionHeading eyebrow="Research" title="Academic Research" />
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
							{academicProjects.map((project) => (
								<ProjectCard key={project.id} project={project} />
							))}
						</div>
					</div>
				</>
			)}
		</div>
	);
}

export default Projects;
