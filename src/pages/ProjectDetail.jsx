import { useParams, Link, Navigate } from "react-router-dom";
import MarkdownRenderer from "../components/MarkdownRenderer.jsx";
import { useFetch } from "../hooks/useFetch";
import NewTab from "../components/NewTab";
import { useSeo } from "../seo/useSeo";
import { projectMeta } from "../seo/meta";

function ProjectDetail() {
	const { id } = useParams();

	const { data: projects, loading: loadingProjects, error: projectsError } = useFetch(
		`${import.meta.env.BASE_URL}data/projects/index.json`
	);

	const project = projects?.find((p) => p.id === id);

	// Fetch markdown content only if the project is loaded and has a writeup
	const { data: writeupContent, loading: loadingWriteup } = useFetch(
		project && (project.hasWriteup || project.writeup)
			? `${import.meta.env.BASE_URL}data/projects/${id}.md`
			: null,
		true
	);

	useSeo(project ? projectMeta(project) : null);

	const loading = loadingProjects || loadingWriteup;
	const error = projectsError;

	// Show loading state while fetching
	if (loading) {
		return (
			<div className="w-full max-w-6xl mx-auto animate-in pb-12 text-left">
				<div className="mb-10 flex justify-start">
					<Link
						to="/projects"
						className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
					>
						<span className="transform group-hover:-translate-x-1 transition-transform">←</span>
						Back to Projects
					</Link>
				</div>
				<div className="flex items-center justify-center py-32 text-gray-400 text-lg">
					Loading project...
				</div>
			</div>
		);
	}

	// 404 — project not found or fetch error
	if (error || !project) {
		return <Navigate to="/projects" replace />;
	}

	const techStackArray = project.techStack
		? project.techStack.split(",").map((t) => t.trim())
		: [];

	return (
		<div className="w-full max-w-6xl mx-auto animate-in pb-12 text-left">
			{/* Back button */}
			<div className="mb-10 flex justify-start">
				<Link
					to="/projects"
					className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
				>
					<span className="transform group-hover:-translate-x-1 transition-transform">←</span>
					Back to Projects
				</Link>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 relative z-10 w-full text-left">
				{/* Main Content (Left) */}
				<div className="lg:col-span-8 flex flex-col w-full text-left">
					{/* Header Meta */}
					<div className="mb-6 flex flex-wrap items-center gap-4">
						<span className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-semibold tracking-widest uppercase">
							{project.location}
						</span>
						{/^https?:\/\//.test(project.link ?? "") && (
							<a
								href={project.link}
								target="_blank"
								rel="noopener noreferrer"
								className="text-gray-400 hover:text-white underline underline-offset-4 decoration-gray-600 hover:decoration-cyan-400 transition-all font-medium"
							>
								{project.link.includes("github.com") ? "View on GitHub" : "Visit project"} <span aria-hidden="true">↗</span><NewTab />
							</a>
						)}
					</div>

					{/* Markdown Content */}
					{writeupContent ? (
						<div className="mt-4 text-left w-full">
							<MarkdownRenderer content={writeupContent} />
						</div>
					) : (
						<div className="mt-8 text-left w-full">
							<h1 className="text-4xl sm:text-5xl font-bold text-white mb-6 font-display tracking-tight">
								{project.title}
							</h1>
							<p className="text-gray-300 text-lg leading-relaxed mb-8">
								{project.description}
							</p>
							<div className="p-6 rounded-xl bg-gray-800/30 border border-gray-700/50 text-left">
								<p className="text-gray-400 italic">Detailed writeup coming soon.</p>
							</div>
						</div>
					)}
				</div>

				{/* Sidebar (Right) */}
				<div className="lg:col-span-4 mt-8 lg:mt-0">
					<div className="sticky top-48 pt-2">
						<h3 className="text-xl font-bold text-white mb-6 font-display">Tech Stack</h3>
						<div className="flex flex-wrap gap-2 sm:gap-3">
							{techStackArray.map((tech, i) => (
								<span
									key={i}
									className="px-3 py-1.5 bg-black/50 border border-gray-700/50 rounded-lg text-gray-300 text-xs sm:text-sm font-medium hover:border-cyan-500/50 hover:text-cyan-100 transition-colors cursor-default backdrop-blur-sm shadow-inner"
								>
									{tech}
								</span>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default ProjectDetail;
