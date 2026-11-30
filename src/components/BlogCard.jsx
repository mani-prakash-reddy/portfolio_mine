import { Link } from "react-router-dom";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";

// Category → gradient mapping for CSS banner fallback
const TAG_GRADIENTS = {
  "AI":         "linear-gradient(135deg, #0a0f1e 0%, #0d2137 50%, #06b6d4 100%)",
  "Multi-Agent":"linear-gradient(135deg, #0a0f1e 0%, #1a0d37 50%, #8b5cf6 100%)",
  "Engineering":"linear-gradient(135deg, #0a0f1e 0%, #0d2137 50%, #22d3ee 100%)",
  "RAG":        "linear-gradient(135deg, #0a0f1e 0%, #1a1d0a 50%, #84cc16 100%)",
  "LLMs":       "linear-gradient(135deg, #0a0f1e 0%, #1a0a12 50%, #f472b6 100%)",
  "Production": "linear-gradient(135deg, #0a0f1e 0%, #1a110a 50%, #f97316 100%)",
  "DevOps":     "linear-gradient(135deg, #0a0f1e 0%, #0d1a0d 50%, #4ade80 100%)",
  "MCP":        "linear-gradient(135deg, #0a0f1e 0%, #1a0d1a 50%, #c084fc 100%)",
  "Tooling":    "linear-gradient(135deg, #0a0f1e 0%, #0d2137 50%, #38bdf8 100%)",
  "Vector DB":  "linear-gradient(135deg, #0a0f1e 0%, #1a0a0a 50%, #fb923c 100%)",
  "Search":     "linear-gradient(135deg, #0a0f1e 0%, #0a1a1a 50%, #34d399 100%)",
  "Fine-Tuning":"linear-gradient(135deg, #0a0f1e 0%, #1a1a0a 50%, #fbbf24 100%)",
  "LoRA":       "linear-gradient(135deg, #0a0f1e 0%, #1a0a1a 50%, #a78bfa 100%)",
  "Prompting":  "linear-gradient(135deg, #0a0f1e 0%, #0d1a0a 50%, #86efac 100%)",
  "Product":    "linear-gradient(135deg, #0a0f1e 0%, #1a0d0a 50%, #f87171 100%)",
  "Design":     "linear-gradient(135deg, #0a0f1e 0%, #0a0d1a 50%, #60a5fa 100%)",
  "default":    "linear-gradient(135deg, #0a0f1e 0%, #0d1a2d 50%, #06b6d4 100%)",
};

const TAG_COLORS = {
  "AI":         "#06b6d4",
  "Multi-Agent":"#8b5cf6",
  "Engineering":"#22d3ee",
  "RAG":        "#84cc16",
  "LLMs":       "#f472b6",
  "Production": "#f97316",
  "DevOps":     "#4ade80",
  "MCP":        "#c084fc",
  "Tooling":    "#38bdf8",
  "Vector DB":  "#fb923c",
  "Search":     "#34d399",
  "Fine-Tuning":"#fbbf24",
  "LoRA":       "#a78bfa",
  "Prompting":  "#86efac",
  "Product":    "#f87171",
  "Design":     "#60a5fa",
  "Graph RAG":  "#2dd4bf",
  "Reranking":  "#e879f9",
  "Architecture": "#fde047",
  "Open Source": "#fb7185",
  "Voice AI": "#22c55e", "Security": "#f43f5e", "Evaluation": "#818cf8", "Agents": "#facc15", "Computer Vision": "#ff7a59", "Career": "#c4b5fd", "Cloudflare": "#f6821f", "LangGraph": "#a3e635", "Deep Learning": "#38bdf8",
  "default":    "#06b6d4",
};

function getGradient(tags) {
  if (!tags || tags.length === 0) return TAG_GRADIENTS["default"];
  return TAG_GRADIENTS[tags[0]] || TAG_GRADIENTS["default"];
}

function getTagColor(tag) {
  return TAG_COLORS[tag] || TAG_COLORS["default"];
}

function BlogCard({ blog, featured = false }) {
  const coverGradient = getGradient(blog.tags);
  const accentColor = blog.tags?.[0] ? getTagColor(blog.tags[0]) : "#06b6d4";

  return (
    <Link
      to={`/blogs/${blog.slug}`}
      className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-2xl"
      id={`blog-card-${blog.slug}`}
    >
      <article
        className="relative h-full flex flex-col rounded-2xl overflow-hidden border border-gray-800/60 bg-black/40 backdrop-blur-sm transition-all duration-500 hover:border-opacity-80 hover:shadow-2xl hover:-translate-y-1"
        style={{
          "--accent": accentColor,
          boxShadow: "0 0 0 0 transparent",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = `0 8px 40px -8px ${accentColor}40, 0 0 0 1px ${accentColor}30`;
          e.currentTarget.style.borderColor = `${accentColor}50`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = "0 0 0 0 transparent";
          e.currentTarget.style.borderColor = "";
        }}
      >
        {/* Cover banner */}
        <div
          className={`relative overflow-hidden ${featured ? "h-52" : "h-36"} flex-shrink-0`}
          style={{ background: coverGradient }}
        >
          {blog.coverImage ? (
            <img
              src={`${import.meta.env.BASE_URL}${blog.coverImage}`}
              alt={`Cover illustration for "${blog.title}"`}
              width="1200"
              height="630"
              className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
              decoding="async"
            />
          ) : (
            /* Decorative noise / grid overlay on gradient */
            <div className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `radial-gradient(circle at 20% 50%, ${accentColor}55 0%, transparent 60%),
                                  radial-gradient(circle at 80% 20%, ${accentColor}33 0%, transparent 50%)`,
              }}
            />
          )}

          {/* Subtle grid lines */}
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `linear-gradient(${accentColor}22 1px, transparent 1px),
                                linear-gradient(90deg, ${accentColor}22 1px, transparent 1px)`,
              backgroundSize: "32px 32px",
            }}
          />

          {/* Featured badge */}
          {featured && (
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
              style={{ background: `${accentColor}20`, color: accentColor, border: `1px solid ${accentColor}50` }}
            >
              ★ Featured
            </div>
          )}

          {/* Read time pill */}
          {blog.readTime && (
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs text-gray-300 font-medium border border-white/10">
              {blog.readTime} min read
            </div>
          )}
        </div>

        {/* Card body */}
        <div className="flex flex-col flex-grow p-5 sm:p-6 gap-3">
          {/* Tags + date */}
          <div className="flex flex-wrap items-center gap-2">
            {blog.tags?.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
                style={{
                  background: `${getTagColor(tag)}18`,
                  color: getTagColor(tag),
                  border: `1px solid ${getTagColor(tag)}40`,
                }}
              >
                {tag}
              </span>
            ))}
            <time dateTime={blog.published} className="ml-auto text-xs text-gray-400 whitespace-nowrap">{blog.date}</time>
          </div>

          {/* Title */}
          <h3
            className={`font-bold text-white leading-snug transition-colors duration-300 group-hover:text-cyan-200 ${
              featured ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"
            }`}
          >
            {blog.title}
          </h3>

          {/* Excerpt */}
          <p className="text-gray-400 text-sm leading-relaxed flex-grow line-clamp-3">
            {blog.excerpt}
          </p>

          {/* Footer */}
          <div className="mt-auto pt-4 border-t border-gray-800/50 flex items-center justify-between">
            <span className="text-xs text-gray-400">Mani Prakash</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-sm transition-all duration-300"
              style={{ color: accentColor }}
            >
              <ShinyText text="Read post" disabled={false} speed={3} className="text-sm" />
              <span className="transform group-hover:translate-x-1 transition-transform duration-300">→</span>
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export default BlogCard;
