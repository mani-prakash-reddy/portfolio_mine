import BlogCard from "../components/BlogCard.jsx";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import { useFetch } from "../hooks/useFetch";

function Blogs() {
	const { data: blogs, loading, error } = useFetch(
		`${import.meta.env.BASE_URL}data/blogs/index.json`
	);

	const hasPosts = Array.isArray(blogs) && blogs.length > 0;

	return (
		<div className="flex flex-col gap-12 lg:gap-16 animate-in w-full">
			{/* Header */}
			<div className="flex flex-col items-center text-center gap-4">
				<BlurText
					text="Blogs"
					delay={100}
					animateBy="words"
					direction="top"
					className="text-[4rem] sm:text-[5rem] lg:text-[6rem] font-bold leading-none font-display tracking-tight"
				/>
				<div className="max-w-2xl mx-auto">
					<ShinyText
						text="Thoughts on AI, engineering, and the things I'm building."
						disabled={false}
						speed={3}
						className="text-lg sm:text-xl text-gray-400 font-medium tracking-wide"
					/>
				</div>
			</div>

			{/* Loading */}
			{loading && (
				<div className="flex items-center justify-center py-24 text-gray-500 text-lg">
					Loading posts...
				</div>
			)}

			{/* Error */}
			{error && (
				<div className="flex items-center justify-center py-24 text-red-400">
					Failed to load blog posts.
				</div>
			)}

			{/* Empty state */}
			{!loading && !error && !hasPosts && (
				<div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
					<div className="text-6xl">🔥</div>
					<h2 className="text-2xl sm:text-3xl font-bold text-white font-display">
						Still cooking
					</h2>
					<p className="text-gray-400 max-w-md">
						I'm working on writing up my thoughts on AI, multi-agent systems,
						and lessons from production deployments. Check back soon.
					</p>
				</div>
			)}

			{/* Posts grid */}
			{!loading && !error && hasPosts && (
				<div className="flex flex-col gap-6">
					<div className="flex items-center gap-4">
						<h2 className="text-3xl sm:text-4xl font-bold font-display">All Posts</h2>
						<div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow" />
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
						{blogs.map((blog, index) => (
							<BlogCard key={index} blog={blog} />
						))}
					</div>
				</div>
			)}
		</div>
	);
}

export default Blogs;
