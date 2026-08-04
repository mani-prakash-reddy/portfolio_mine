import { useNavigate } from "react-router-dom";
import ProfileCard from "../blocks/Components/ProfileCard/ProfileCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import ProjectCard from "../components/ProjectCard.jsx";
import StarBorder from "../blocks/Animations/StarBorder/StarBorder";
import me from "../assets/me.png";
import { useFetch } from "../hooks/useFetch";

function Home() {
	const navigate = useNavigate();

	const { data: personalInfo } = useFetch(
		`${import.meta.env.BASE_URL}data/personal.json`
	);
	const { data: workExperience } = useFetch(
		`${import.meta.env.BASE_URL}data/experience.json`
	);
	const { data: projects } = useFetch(
		`${import.meta.env.BASE_URL}data/projects/index.json`
	);
	const { data: education } = useFetch(
		`${import.meta.env.BASE_URL}data/education.json`
	);
	const { data: skillsData, loading, error } = useFetch(
		`${import.meta.env.BASE_URL}data/skills.json`
	);

	// Safe defaults while loading
	const info = personalInfo ?? {};
	const experiences = workExperience ?? [];
	const featuredProjects = projects?.slice(0, 4) ?? [];
	const educationList = education ?? [];
	const skillsList = skillsData?.skillsList ?? [];

	return (
		<div className="flex flex-col gap-16 lg:gap-24 animate-in">
			{/* Hero Section */}
			<section className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
				{/* Profile Card Container */}
				<div className="flex-shrink-0 relative group">
					<div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
					<div className="relative">
						<ProfileCard
							name={info.name}
							title={info.title}
							handle={info.handle}
							status={info.status}
							contactText={info.contactText}
							avatarUrl={me}
							showUserInfo={true}
							enableTilt={true}
							onContactClick={() => navigate("/contact")}
						/>
					</div>
				</div>

				{/* Introduction */}
				<div className="flex flex-col gap-6 text-center lg:text-left flex-grow">
					<div className="flex flex-col items-center lg:items-start">
						<BlurText
							text={info.name ?? ""}
							delay={150}
							animateBy="letters"
							direction="top"
							className="text-[5rem] sm:text-[7rem] lg:text-[8rem] xl:text-[9rem] font-bold leading-none font-display tracking-tighter"
						/>
						<ShinyText
							text={info.title ? `An ${info.title}` : ""}
							disabled={false}
							speed={3}
							className="text-xl sm:text-2xl lg:text-3xl text-gray-400 font-medium tracking-wide mt-2"
						/>
					</div>

					<div className="text-left mx-auto lg:mx-0">
						<ScrambledText
							className="text-sm sm:text-base text-gray-400 leading-relaxed"
							radius={100}
							duration={1.2}
							speed={0.5}
							scrambleChars=".:">
							{info.description ?? ""}
						</ScrambledText>
					</div>

					<div className="flex flex-wrap gap-4 mt-4 justify-center lg:justify-start">
						<button
							onClick={() => window.open(`${import.meta.env.BASE_URL}resume`, "_blank")}
							className="group relative px-6 py-3 bg-transparent overflow-hidden rounded-full border border-gray-600 hover:border-cyan-500 transition-colors duration-300">
							<div className="absolute inset-0 w-0 bg-cyan-500/10 transition-all duration-300 ease-out group-hover:w-full"></div>
							<ShinyText
								text="View Resume"
								disabled={false}
								speed={3}
								className="relative z-10 text-base font-bold tracking-wider"
							/>
						</button>
						<button
							onClick={() => navigate("/projects")}
							className="group relative px-6 py-3 bg-transparent overflow-hidden rounded-full border border-gray-600 hover:border-cyan-500 transition-colors duration-300">
							<div className="absolute inset-0 w-0 bg-cyan-500/10 transition-all duration-300 ease-out group-hover:w-full"></div>
							<ShinyText
								text="See My Work"
								disabled={false}
								speed={3}
								className="relative z-10 text-base font-bold tracking-wider"
							/>
						</button>
					</div>
				</div>
			</section>

			{/* Work Experience Section */}
			<section className="flex flex-col gap-8">
				<div className="flex items-center gap-4">
					<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">Work Experience</h2>
					<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow"></div>
				</div>

				<div className="grid grid-cols-1 gap-6">
					{experiences.map((experience, index) => (
						<StarBorder key={index} color="cyan" speed="5s" className="w-full">
							<div className="sm:p-2 flex flex-col lg:flex-row gap-2">
								<div className="lg:w-1/3 flex flex-col gap-1 items-start text-left">
									<h3 className="text-xl sm:text-xl font-bold text-white w-full">
										{experience.title}
									</h3>
									<div className="w-full">
										<ShinyText
											text={experience.company}
											disabled={false}
											speed={3}
											className="text-lg font-semibold text-cyan-400 inline-block"
										/>
									</div>
									<span className="inline-block px-3 py-1 bg-gray-800/50 rounded-full text-sm text-gray-300 w-max mt-2 border border-gray-700">
										{experience.duration}
									</span>
								</div>
								<div className="lg:w-2/3 flex flex-col gap-4">
									<p className="text-gray-300 text-base text-justify sm:text-lg leading-relaxed">
										{experience.description}
									</p>
									<div className="flex flex-wrap items-center gap-2 mt-2">
										<span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Tech Stack:</span>
										<GradientText
											colors={["#3b82f6", "#06b6d4", "#3b82f6"]}
											animationSpeed={4}
											showBorder={false}
											className="p-1 font-medium text-sm text-left sm:text-base">
											{experience.techStack}
										</GradientText>
									</div>
								</div>
							</div>
						</StarBorder>
					))}
				</div>
			</section>

			{/* Skills Section */}
			{!loading && !error && skillsList.length > 0 && (
				<section className="flex flex-col gap-8">
					<div className="flex items-center gap-4">
						<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">Skills</h2>
						<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow"></div>
					</div>

					<div className="flex flex-col gap-3 text-left p-4 bg-gradient-to-br from-black/60 to-black/20 transition-all duration-500">
						{skillsList.map((skill, index) => (
							<div key={index} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
								<span className="font-semibold text-base sm:text-lg text-white whitespace-nowrap min-w-[200px]">
									{skill.title}
								</span>
								<ShinyText
									text={skill.items.join(", ")}
									disabled={false}
									speed={3}
									className="text-sm sm:text-base text-gray-400 pl-2 sm:pl-0"
								/>
							</div>
						))}
					</div>
				</section>
			)}

			{/* Featured Projects Section */}
			<section className="flex flex-col gap-8">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-4 flex-grow">
						<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display whitespace-nowrap">Featured Projects</h2>
						<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow"></div>
					</div>
					<button
						onClick={() => navigate("/projects")}
						className="hidden sm:flex items-center gap-2 hover:text-cyan-300 transition-colors font-medium">
						<ShinyText
							text="View All"
							disabled={false}
							speed={3}
							className="relative z-10 text-lg font-bold tracking-wider"
						/>
						<span className="text-xl">→</span>
					</button>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-12">
					{featuredProjects.map((project, index) => (
						<ProjectCard key={index} project={project} />
					))}
				</div>

				<button
					onClick={() => navigate("/projects")}
					className="sm:hidden w-full py-4 border border-gray-700 rounded-xl text-cyan-400 hover:bg-gray-800/50 transition-colors font-medium flex justify-center items-center gap-2">
					<ShinyText
						text="View All"
						disabled={false}
						speed={3}
						className="relative z-10 text-lg font-bold tracking-wider"
					/>
					<span>→</span>
				</button>
			</section>

			{/* Education Section */}
			<section className="flex flex-col gap-8">
				<div className="flex items-center gap-4">
					<h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">Education</h2>
					<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow"></div>
				</div>

				<div className="grid gap-6">
					{educationList.map((edu, index) => (
						<StarBorder key={index} color="cyan" speed="5s" className="h-full">
							<div className="sm:p-8 flex flex-col h-full gap-4 items-start text-left">
								<div className="w-full">
									<h3 className="text-lg sm:text-xl font-bold text-white mb-1">
										{edu.degree}
									</h3>
									<ShinyText
										text={edu.institution}
										disabled={false}
										speed={3}
										className="text-base sm:text-lg font-medium text-cyan-400 inline-block"
									/>
								</div>
								<span className="inline-block px-3 py-1 bg-gray-800/50 rounded-full text-xs text-gray-300 w-max border border-gray-700">
									{edu.duration}
								</span>
								<p className="text-gray-400 text-sm sm:text-base mt-auto w-full">
									{edu.description}
								</p>
							</div>
						</StarBorder>
					))}
				</div>
			</section>
		</div>
	);
}

export default Home;
