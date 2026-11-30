import { Link, useNavigate } from "react-router-dom";
import ProfileCard from "../blocks/Components/ProfileCard/ProfileCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import ProjectCard from "../components/ProjectCard.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import StatsStrip from "../components/StatsStrip.jsx";
import ExperienceTimeline from "../components/ExperienceTimeline.jsx";
import me from "../assets/me.webp";
import { useFetch } from "../hooks/useFetch";
import NewTab from "../components/NewTab";
import { useSeo } from "../seo/useSeo";
import { homeMeta } from "../seo/meta";

const BASE = import.meta.env.BASE_URL;

const primaryBtn =
	"inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-cyan-400 text-black font-bold tracking-wide hover:bg-cyan-300 transition-colors";
const ghostBtn =
	"inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-gray-600 text-white font-semibold tracking-wide hover:border-cyan-400 hover:bg-cyan-500/10 transition-colors";

function Home() {
	const navigate = useNavigate();

	const { data: personalInfo } = useFetch(`${BASE}data/personal.json`);
	const { data: workExperience } = useFetch(`${BASE}data/experience.json`);
	const { data: projects } = useFetch(`${BASE}data/projects/index.json`);
	const { data: educationData } = useFetch(`${BASE}data/education.json`);
	const { data: skillsData } = useFetch(`${BASE}data/skills.json`);
	const { data: blogs } = useFetch(`${BASE}data/blogs/index.json`);

	const info = personalInfo ?? {};
	const experiences = workExperience ?? [];
	const featuredProjects = (projects ?? []).filter((p) => p.featured).slice(0, 4);
	const educationList = educationData?.education ?? [];
	const certifications = educationData?.certifications ?? [];
	const publications = educationData?.publications ?? [];
	const skillsList = skillsData?.skillsList ?? [];
	const latestPosts = (Array.isArray(blogs) ? blogs : []).slice(0, 3);

	useSeo(homeMeta({ personal: info, experiences, education: educationData ?? {} }));

	return (
		<div className="flex flex-col gap-16 lg:gap-24 animate-in">
			{/* Hero */}
			<section className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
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

				<div className="flex flex-col gap-6 text-center lg:text-left flex-grow min-w-0">
					<h1 className="sr-only">
						{info.fullName ?? "Mani Prakash Reddy G."}, {info.title ?? "AI/ML Engineer"}
					</h1>
					<div className="flex flex-col items-center lg:items-start" aria-hidden="true">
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

					{/* Current role chip: the first thing a recruiter should learn */}
					{experiences[0]?.current && (
						<div className="flex justify-center lg:justify-start">
							<span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-sm text-cyan-200">
								<span className="relative flex h-2 w-2">
									<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
									<span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
								</span>
								Now: {experiences[0].title} at {experiences[0].company}
							</span>
						</div>
					)}

					<div className="text-left mx-auto lg:mx-0 max-w-2xl">
						<ScrambledText
							className="!text-[0.95rem] sm:!text-base !leading-relaxed text-gray-300"
							radius={100}
							duration={1.2}
							speed={0.5}
							scrambleChars=".:">
							{info.description ?? ""}
						</ScrambledText>
					</div>

					<div className="flex flex-wrap gap-3 sm:gap-4 mt-2 justify-center lg:justify-start">
						<a href={`${BASE}Mani_Prakash_AI_ML_Engineer.pdf`} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
							View Resume
							<span aria-hidden="true">↗</span><NewTab />
						</a>
						<Link to="/projects" className={ghostBtn}>See My Work</Link>
						<Link to="/contact" className={ghostBtn}>Get in Touch</Link>
					</div>
				</div>
			</section>

			<StatsStrip stats={info.stats} />

			{/* Experience */}
			<section className="flex flex-col gap-8" aria-labelledby="experience-heading">
				<SectionHeading id="experience-heading" eyebrow="Career" title="Work Experience" />
				<ExperienceTimeline experiences={experiences} />
			</section>

			{/* Featured Projects */}
			<section className="flex flex-col gap-8">
				<SectionHeading
					eyebrow="Selected work"
					title="Featured Projects"
					action={
						<Link to="/projects" className="hidden sm:inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold whitespace-nowrap pb-2">
							View all <span aria-hidden="true">→</span>
						</Link>
					}
				/>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
					{featuredProjects.map((project) => (
						<ProjectCard key={project.id} project={project} />
					))}
				</div>
				<Link
					to="/projects"
					className="sm:hidden w-full py-4 border border-gray-700 rounded-xl text-cyan-400 hover:bg-gray-800/50 transition-colors font-medium flex justify-center items-center gap-2">
					View all projects <span aria-hidden="true">→</span>
				</Link>
			</section>

			{/* Latest writing */}
			{latestPosts.length > 0 && (
				<section className="flex flex-col gap-8">
					<SectionHeading
						eyebrow="Writing"
						title="Latest from the Blog"
						action={
							<Link to="/blogs" className="hidden sm:inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold whitespace-nowrap pb-2">
								All posts <span aria-hidden="true">→</span>
							</Link>
						}
					/>
					<ul className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
						{latestPosts.map((post) => (
							<li key={post.slug}>
								<Link to={`/blogs/${post.slug}`} className="surface-card group h-full overflow-hidden flex flex-col text-left">
									{post.coverImage && (
										<img
											src={`${BASE}${post.coverImage}`}
											alt={`Cover illustration for "${post.title}"`}
											width="1200"
											height="630"
											loading="lazy"
											decoding="async"
											className="w-full h-40 object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-700"
										/>
									)}
									<div className="p-5 flex flex-col gap-2 flex-grow">
										<time dateTime={post.published} className="text-xs text-gray-400">{post.date} · {post.readTime} min read</time>
										<h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug font-display">{post.title}</h3>
										<p className="text-sm text-gray-400 line-clamp-3">{post.excerpt}</p>
									</div>
								</Link>
							</li>
						))}
					</ul>
				</section>
			)}

			{/* Skills */}
			{skillsList.length > 0 && (
				<section className="flex flex-col gap-8">
					<SectionHeading
						eyebrow="Toolbox"
						title="Skills"
						action={
							<Link to="/skills" className="hidden sm:inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold whitespace-nowrap pb-2">
								Explore in 3D <span aria-hidden="true">→</span>
							</Link>
						}
					/>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						{skillsList.map((group) => (
							<div key={group.title} className="surface-card p-5 flex flex-col gap-3 text-left">
								<h3 className="text-sm font-semibold uppercase tracking-widest text-cyan-400">{group.title}</h3>
								<ul className="flex flex-wrap gap-2">
									{group.items.map((item) => (
										<li
											key={item}
											className="px-3 py-1 bg-black/50 border border-gray-700/50 rounded-lg text-gray-300 text-xs sm:text-sm font-medium hover:border-cyan-500/50 hover:text-cyan-100 transition-colors">
											{item}
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</section>
			)}

			{/* Research */}
			{publications.length > 0 && (
				<section className="flex flex-col gap-8">
					<SectionHeading eyebrow="Research" title="Publications" />
					<ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
						{publications.map((pub) => (
							<li key={pub.title} className="h-full">
								<a
									href={pub.link}
									target="_blank"
									rel="noopener noreferrer"
									className="surface-card h-full p-5 flex flex-col gap-3 text-left group">
									<span className="self-start px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/30">
										Published
									</span>
									<h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
										{pub.title} <span aria-hidden="true" className="text-sm text-gray-400">↗</span><NewTab />
									</h3>
									<p className="text-sm text-gray-400 mt-auto">{pub.tech}</p>
									<p className="text-xs text-gray-400">{pub.period}</p>
								</a>
							</li>
						))}
					</ul>
				</section>
			)}

			{/* Education & certifications */}
			<section className="flex flex-col gap-8">
				<SectionHeading eyebrow="Background" title="Education" />
				<div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
					<div className="lg:col-span-3 flex flex-col gap-4">
						{educationList.map((edu) => (
							<article key={edu.institution} className="surface-card p-5 sm:p-8 flex flex-col gap-3 text-left h-full">
								<h3 className="text-lg sm:text-xl font-bold text-white">{edu.degree}</h3>
								<a href={edu.link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 font-semibold w-max">
									{edu.institution} <span aria-hidden="true">↗</span><NewTab />
								</a>
								<div className="flex flex-wrap gap-2 text-xs text-gray-300">
									<span className="px-3 py-1 bg-gray-800/50 rounded-full border border-gray-700">{edu.duration}</span>
									<span className="px-3 py-1 bg-gray-800/50 rounded-full border border-gray-700">{edu.location}</span>
								</div>
								<p className="text-gray-400 text-sm sm:text-base">{edu.description}</p>
							</article>
						))}
					</div>
					<div className="lg:col-span-2 surface-card p-5 sm:p-8 flex flex-col gap-4 text-left">
						<h3 className="text-sm font-semibold uppercase tracking-widest text-cyan-400">Certifications</h3>
						<ul className="flex flex-col gap-4">
							{certifications.map((c) => (
								<li key={c.title}>
									<a href={c.link} target="_blank" rel="noopener noreferrer" className="group flex flex-col">
										<span className="font-semibold text-white group-hover:text-cyan-300 transition-colors">
											{c.title} <span aria-hidden="true" className="text-xs text-gray-400">↗</span><NewTab />
										</span>
										<span className="text-sm text-gray-400">{c.issuer} · {c.date}</span>
									</a>
								</li>
							))}
						</ul>
					</div>
				</div>
			</section>

			{/* Closing call to action */}
			<section className="surface-card p-8 sm:p-12 flex flex-col items-center text-center gap-5">
				<h2 className="text-3xl sm:text-4xl font-bold font-display text-white">Building something agentic?</h2>
				<p className="text-gray-400 max-w-xl">
					I'm open to roles and projects around LLM agents, RAG and voice AI. The fastest way to reach me is email.
				</p>
				<div className="flex flex-wrap gap-3 justify-center">
					{info.email && (
						<a href={`mailto:${info.email}`} className={primaryBtn}>Email me</a>
					)}
					<Link to="/contact" className={ghostBtn}>Contact form</Link>
				</div>
			</section>
		</div>
	);
}

export default Home;
