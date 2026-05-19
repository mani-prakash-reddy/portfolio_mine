import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import { Link } from "react-router-dom";

function BlogCard({ blog }) {
	return (
		<div className="group h-full block">
			<div className="relative h-full flex flex-col p-6 sm:p-8 z-10 bg-gradient-to-br from-black/60 to-black/20 transition-all duration-500 border border-gray-800 rounded-2xl hover:border-cyan-500/50">

				{/* Top meta row */}
				<div className="flex flex-wrap items-center gap-3 mb-4">
					{blog.tags?.map((tag, i) => (
						<span
							key={i}
							className="inline-block px-3 py-1 rounded-full bg-cyan-900/30 border border-cyan-500/20 text-cyan-400 text-xs font-semibold tracking-wider uppercase backdrop-blur-md"
						>
							{tag}
						</span>
					))}
					<span className="ml-auto text-xs text-gray-500 whitespace-nowrap">
						{blog.date}
					</span>
				</div>

				{/* Title */}
				<h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors duration-300">
					{blog.title}
				</h3>

				{/* Excerpt */}
				<p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-8 flex-grow">
					{blog.excerpt}
				</p>

				{/* Footer */}
				<div className="mt-auto space-y-4">
					<div className="h-px w-full bg-gradient-to-r from-gray-700/50 via-gray-700/20 to-transparent" />
					<div className="flex items-center justify-between">
						<span className="text-xs text-gray-500">
							{blog.readTime ? `${blog.readTime} min read` : ""}
						</span>
						<Link
							to={`/blog/${blog.slug}`}
							className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold group/link transition-colors"
						>
							<ShinyText
								text="Read More"
								disabled={false}
								speed={3}
								className="text-base"
							/>
							<span className="transform group-hover/link:translate-x-1 transition-transform duration-300">→</span>
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}

export default BlogCard;
