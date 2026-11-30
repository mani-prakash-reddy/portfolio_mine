import { useState, useMemo, useRef } from "react";
import BlogCard from "../components/BlogCard.jsx";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import { ChromaGrid } from "../blocks/Components/ChromaGrid/ChromaGrid";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../seo/useSeo";
import { blogsMeta } from "../seo/meta";
import { useNavigate } from "react-router-dom";
import { useShortcuts } from "../lib/shortcuts";

const POSTS_PER_PAGE = 6;

// Derive a ChromaGrid-compatible item from a blog post
function blogToChromaItem(blog) {
  const TAG_COLORS = {
    "AI": "#06b6d4", "Multi-Agent": "#8b5cf6", "Engineering": "#22d3ee",
    "RAG": "#84cc16", "LLMs": "#f472b6", "Production": "#f97316",
    "DevOps": "#4ade80", "MCP": "#c084fc", "Tooling": "#38bdf8",
    "Vector DB": "#fb923c", "Search": "#34d399", "Fine-Tuning": "#fbbf24",
    "LoRA": "#a78bfa", "Prompting": "#86efac", "Product": "#f87171",
    "Design": "#60a5fa", "Graph RAG": "#2dd4bf", "Reranking": "#e879f9", "Architecture": "#fde047", "Open Source": "#fb7185",
  "Voice AI": "#22c55e", "Security": "#f43f5e", "Evaluation": "#818cf8", "Agents": "#facc15", "Computer Vision": "#ff7a59", "Career": "#c4b5fd", "Cloudflare": "#f6821f", "LangGraph": "#a3e635", "Deep Learning": "#38bdf8", "default": "#06b6d4",
  };
  const TAG_GRADIENTS = {
    "AI":         "linear-gradient(145deg, #06b6d4, #000)",
    "Multi-Agent":"linear-gradient(145deg, #8b5cf6, #000)",
    "Engineering":"linear-gradient(145deg, #22d3ee, #000)",
    "RAG":        "linear-gradient(145deg, #84cc16, #000)",
    "LLMs":       "linear-gradient(145deg, #f472b6, #000)",
    "Production": "linear-gradient(145deg, #f97316, #000)",
    "DevOps":     "linear-gradient(145deg, #4ade80, #000)",
    "MCP":        "linear-gradient(145deg, #c084fc, #000)",
    "Tooling":    "linear-gradient(145deg, #38bdf8, #000)",
    "Vector DB":  "linear-gradient(145deg, #fb923c, #000)",
    "Search":     "linear-gradient(145deg, #34d399, #000)",
    "Fine-Tuning":"linear-gradient(145deg, #fbbf24, #000)",
    "LoRA":       "linear-gradient(145deg, #a78bfa, #000)",
    "Prompting":  "linear-gradient(145deg, #86efac, #000)",
    "Product":    "linear-gradient(145deg, #f87171, #000)",
    "Design":     "linear-gradient(145deg, #60a5fa, #000)",
    "default":    "linear-gradient(145deg, #06b6d4, #000)",
  };
  const tag = blog.tags?.[0] || "default";
  const shortTags = (blog.tags || []).slice(0, 3).join(" · ");
  return {
    image: blog.coverImage ? `${import.meta.env.BASE_URL}${blog.coverImage}` : null,
    title: blog.title,
    subtitle: shortTags,
    handle: `${blog.readTime} min read · ${blog.date}`,
    borderColor: TAG_COLORS[tag] || TAG_COLORS["default"],
    gradient: TAG_GRADIENTS[tag] || TAG_GRADIENTS["default"],
    url: `/blogs/${blog.slug}`,
    _isInternal: true,
  };
}

function Blogs() {
  const { data: blogs, loading, error } = useFetch(
    `${import.meta.env.BASE_URL}data/blogs/index.json`
  );

  useSeo(blogsMeta(Array.isArray(blogs) ? blogs : []));
  const navigate = useNavigate();

  useShortcuts("blogs", [
    {
      keys: ["/"],
      label: "Search posts",
      group: "This page",
      run: () => {
        const input = document.getElementById("blog-search");
        input?.focus();
        input?.select();
      },
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const gridRef = useRef(null);

  const hasPosts = Array.isArray(blogs) && blogs.length > 0;

  // Collect all unique tags
  const allTags = useMemo(() => {
    if (!hasPosts) return [];
    const tagSet = new Set();
    blogs.forEach((b) => b.tags?.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet);
  }, [blogs, hasPosts]);

  // Featured post (first featured flag, or first post)
  const featuredPost = useMemo(() => {
    if (!hasPosts) return null;
    return blogs.find((b) => b.featured) || blogs[0];
  }, [blogs, hasPosts]);

  // Filtered + searched posts (excluding featured from the grid)
  const filteredPosts = useMemo(() => {
    if (!hasPosts) return [];
    let list = blogs.filter((b) => b.slug !== featuredPost?.slug);
    if (activeTag) list = list.filter((b) => b.tags?.includes(activeTag));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.excerpt.toLowerCase().includes(q) ||
          b.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [blogs, hasPosts, featuredPost, activeTag, searchQuery]);

  const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  // ChromaGrid items (all posts, navigates internally via router)
  const chromaItems = useMemo(() => {
    if (!hasPosts) return [];
    return blogs.slice(0, 6).map(blogToChromaItem);
  }, [blogs, hasPosts]);

  function handleTagClick(tag) {
    setActiveTag((prev) => (prev === tag ? null : tag));
    setCurrentPage(1);
  }

  function handleSearch(e) {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  }

  function scrollToGrid() {
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-8 animate-in w-full">

      {/* ── 0. Hero — Blog title ─────────────────────────────────────────── */}
      <div className="flex flex-col items-center text-center">
        <h1 className="contents">
        <BlurText
          as="span"
          text="Blogs"
          delay={80}
          animateBy="words"
          direction="top"
          className="text-[5rem] sm:text-[6rem] lg:text-[7rem] font-bold leading-none font-display tracking-tight"
        />
        </h1>
      </div>

      {/* ── Loading skeleton ──────────────────────────────────────────────── */}
      {loading && (
        <div className="flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-2 ">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-gray-800/60 bg-black/30 animate-pulse">
                <div className="h-36 bg-gray-800/60" />
                <div className="p-5 flex flex-col gap-3">
                  <div className="flex gap-2">
                    <div className="h-4 w-16 bg-gray-700/60 rounded-full" />
                    <div className="h-4 w-20 bg-gray-700/60 rounded-full" />
                  </div>
                  <div className="h-5 w-3/4 bg-gray-700/60 rounded" />
                  <div className="h-4 w-full bg-gray-700/40 rounded" />
                  <div className="h-4 w-2/3 bg-gray-700/40 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Error ────────────────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-center justify-center py-24 text-red-400 text-lg">
          Failed to load blog posts.
        </div>
      )}

      {/* ── Empty ────────────────────────────────────────────────────────── */}
      {!loading && !error && !hasPosts && (
        <div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
          <div className="text-6xl">🔥</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-display">Still cooking</h2>
          <p className="text-gray-400 max-w-md">
            Working on write-ups about AI, multi-agent systems, and production deployments. Check back soon.
          </p>
        </div>
      )}

      {/* ── Content ──────────────────────────────────────────────────────── */}
      {!loading && !error && hasPosts && (
        <>
          {/* ── 1. Search + Quick-filter tags + Featured post ────────────── */}
          <section className="flex flex-col gap-6">

            {/* Wide search bar */}
            <div className="relative w-full max-w-2xl mx-auto">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 pointer-events-none"
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                id="blog-search"
                type="search"
                aria-label="Search posts by title, topic or tag"
                aria-keyshortcuts="/"
                autoComplete="off"
                placeholder="Search posts by title, topic, or tag…"
                value={searchQuery}
                onChange={handleSearch}
                className="w-full pl-12 pr-12 py-3.5 rounded-2xl bg-black/50 border border-gray-600 text-white placeholder-gray-300 focus:outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 transition-all text-base backdrop-blur-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => { setSearchQuery(""); setCurrentPage(1); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-200 hover:text-white transition-colors"
                  id="blog-search-clear"
                  type="button"
                  aria-label="Clear search"
                >
                  <span aria-hidden="true">✕</span>
                </button>
              )}
            </div>

            {/* Quick-filter tag pills — hidden on mobile, visible sm+ */}
            <div className="flex flex-nowrap sm:flex-wrap sm:justify-center gap-2 overflow-x-auto pb-2 sm:pb-0" role="group" aria-label="Filter by tag">
              <button
                id="tag-filter-all"
                type="button"
                aria-pressed={activeTag === null}
                onClick={() => handleTagClick(null)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all duration-200 ${
                  activeTag === null
                    ? "bg-cyan-500/20 border-cyan-500/60 shadow-[0_0_12px_-2px_#06b6d480]"
                    : "bg-transparent border-gray-700/60 hover:border-gray-500"
                }`}
              >
                <ShinyText
                  text="All"
                  disabled={false}
                  speed={2.5}
                  className="text-xs font-bold uppercase tracking-wider"
                />
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  id={`tag-filter-${tag.toLowerCase().replace(/\s+/g, "-")}`}
                  type="button"
                  aria-pressed={activeTag === tag}
                  onClick={() => handleTagClick(tag)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all duration-200 ${
                    activeTag === tag
                      ? "bg-cyan-500/20 border-cyan-500/60 shadow-[0_0_12px_-2px_#06b6d480]"
                      : "bg-transparent border-gray-700/60 hover:border-gray-500"
                  }`}
                >
                  <ShinyText
                    text={tag}
                    disabled={false}
                    speed={2.5}
                    className="text-xs font-bold uppercase tracking-wider"
                  />
                </button>
              ))}
            </div>

            {/* Featured post hero — shown only on page 1, no active filter/search */}
            {!activeTag && !searchQuery && currentPage === 1 && featuredPost && (
              <div className="w-full">
                <h2 className="sr-only">Featured post</h2>
                <BlogCard blog={featuredPost} featured={true} />
              </div>
            )}
          </section>

          {/* ── 2. Spotlight ChromaGrid ───────────────────────────────────── */}
          <section className="flex flex-col gap-6" aria-labelledby="spotlight-heading">
            <h2 id="spotlight-heading" className="sr-only">Spotlight</h2>
            <div className="flex items-center gap-4" aria-hidden="true">
              <GradientText
                colors={["#06b6d4", "#8b5cf6", "#06b6d4", "#22d3ee"]}
                animationSpeed={6}
                className="text-2xl sm:text-3xl font-bold font-display"
              >
                Spotlight
              </GradientText>
              <div className="h-px bg-gradient-to-r from-cyan-500/40 to-transparent flex-grow" />
            </div>

            <div className="w-full overflow-x-auto blog-chroma-wrapper">
              <ChromaGrid
                items={chromaItems}
                radius={320}
                columns={3}
                rows={2}
                damping={0.45}
                fadeOut={0.6}
                onNavigate={navigate}
              />
            </div>
          </section>

          {/* ── 3. All Posts grid + pagination ────────────────────────────── */}
          <section ref={gridRef} className="flex flex-col gap-8" id="all-posts">
            {/* Section header */}
            <div className="flex items-center gap-4">
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-white">All Posts</h2>
              <span className="sr-only" role="status" aria-live="polite">{filteredPosts.length} {filteredPosts.length === 1 ? "post" : "posts"} shown</span>
              <div className="h-px bg-gradient-to-r from-gray-600 to-transparent flex-grow" />
              <span className="text-sm text-gray-400 whitespace-nowrap">
                {filteredPosts.length} post{filteredPosts.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Posts grid */}
            {paginatedPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedPosts.map((blog) => (
                  <BlogCard key={blog.slug} blog={blog} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                <div className="text-5xl opacity-50">🔍</div>
                <p className="text-gray-400">No posts match your search.</p>
                <button
                  onClick={() => { setSearchQuery(""); setActiveTag(null); setCurrentPage(1); }}
                  className="text-cyan-400 hover:text-cyan-300 text-sm underline underline-offset-4"
                  id="blog-clear-filters"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="flex items-center justify-center gap-2 pt-4" aria-label="Blog pagination">
                <button
                  id="blog-prev-page"
                  onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); scrollToGrid(); }}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-700/60 text-gray-400 hover:text-white hover:border-cyan-500/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm font-medium"
                >
                  ← Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    id={`blog-page-${page}`}
                    onClick={() => { setCurrentPage(page); scrollToGrid(); }}
                    className={`w-9 h-9 rounded-lg border text-sm font-semibold transition-all duration-200 ${
                      currentPage === page
                        ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-300"
                        : "border-gray-700/60 text-gray-400 hover:border-gray-500 hover:text-gray-300"
                    }`}
                    aria-current={currentPage === page ? "page" : undefined}
                  >
                    {page}
                  </button>
                ))}

                <button
                  id="blog-next-page"
                  onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); scrollToGrid(); }}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-700/60 text-gray-400 hover:text-white hover:border-cyan-500/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm font-medium"
                >
                  Next →
                </button>
              </nav>
            )}

            {/* Page info */}
            {filteredPosts.length > 0 && (
              <p className="text-center text-xs text-gray-400">
                Showing {Math.min((currentPage - 1) * POSTS_PER_PAGE + 1, filteredPosts.length)}–
                {Math.min(currentPage * POSTS_PER_PAGE, filteredPosts.length)} of {filteredPosts.length} posts
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}


export default Blogs;
