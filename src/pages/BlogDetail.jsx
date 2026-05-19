import { useParams, Link, Navigate } from "react-router-dom";
import MarkdownRenderer from "../components/MarkdownRenderer.jsx";
import { useFetch } from "../hooks/useFetch";

function BlogDetail() {
	const { slug } = useParams();

	const { data: blogs, loading: loadingBlogs, error: blogsError } = useFetch(
		`${import.meta.env.BASE_URL}data/blogs/index.json`
	);

	const blog = blogs?.find((b) => b.slug === slug);

	const { data: blogContent, loading: loadingContent } = useFetch(
		blog ? `${import.meta.env.BASE_URL}data/blogs/${slug}.md` : null,
		true
	);

	const loading = loadingBlogs || loadingContent;
	const error = blogsError;

	if (loading) {
		return (
			<div className="w-full max-w-6xl mx-auto animate-in pb-12 text-left">
				<div className="mb-10 flex justify-start">
					<Link
						to="/blogs"
						className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
					>
						<span className="transform group-hover:-translate-x-1 transition-transform">←</span>
						Back to Blogs
					</Link>
				</div>
				<div className="flex items-center justify-center py-32 text-gray-500 text-lg">
					Loading post...
				</div>
			</div>
		);
	}

	if (error || !blog || (!loading && !blogContent)) {
		return <Navigate to="/blogs" replace />;
	}

	return (
		<div className="w-full max-w-4xl mx-auto animate-in pb-12 text-left">
			{/* Back */}
			<div className="mb-10 flex justify-start">
				<Link
					to="/blogs"
					className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
				>
					<span className="transform group-hover:-translate-x-1 transition-transform">←</span>
					Back to Blogs
				</Link>
			</div>

			{/* Post meta */}
			<div className="mb-8 flex flex-wrap items-center gap-3">
				{blog.tags?.map((tag, i) => (
					<span
						key={i}
						className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-semibold tracking-widest uppercase"
					>
						{tag}
					</span>
				))}
				{blog.date && (
					<span className="text-sm text-gray-500 ml-auto">{blog.date}</span>
				)}
				{blog.readTime && (
					<span className="text-sm text-gray-500">{blog.readTime} min read</span>
				)}
			</div>

			{/* Content */}
			<div className="w-full text-left">
				<MarkdownRenderer content={blogContent} />
			</div>
		</div>
	);
}

export default BlogDetail;
