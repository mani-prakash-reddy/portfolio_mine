import { useParams, Link, Navigate, useNavigate } from "react-router-dom";
import { useShortcuts } from "../lib/shortcuts";
import { scrollBehavior } from "../lib/motion";
import { useState, useEffect, useRef } from "react";
import MarkdownRenderer from "../components/MarkdownRenderer.jsx";
import { useFetch } from "../hooks/useFetch";
import { useSeo } from "../seo/useSeo";
import { blogMeta } from "../seo/meta";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";

// Tag → accent color map (mirrors BlogCard)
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
  "AI":         "linear-gradient(135deg, #050d1a 0%, #0d2137 60%, #0a3040 100%)",
  "Multi-Agent":"linear-gradient(135deg, #050d1a 0%, #1a0d37 60%, #2d1a4d 100%)",
  "Engineering":"linear-gradient(135deg, #050d1a 0%, #0d1f37 60%, #0a2d3d 100%)",
  "RAG":        "linear-gradient(135deg, #050d0a 0%, #0d1a0a 60%, #1a2d0a 100%)",
  "LLMs":       "linear-gradient(135deg, #0d050a 0%, #1a0a12 60%, #2d0a1a 100%)",
  "Production": "linear-gradient(135deg, #0d0a05 0%, #1a110a 60%, #2d1a05 100%)",
  "default":    "linear-gradient(135deg, #050d1a 0%, #0d2137 60%, #0a3040 100%)",
};

function getAccent(tags) {
  return TAG_COLORS[tags?.[0]] || TAG_COLORS["default"];
}
function getHeroGradient(tags) {
  return TAG_GRADIENTS[tags?.[0]] || TAG_GRADIENTS["default"];
}

// Parse H2 headings from markdown content for the TOC
function parseToc(content) {
  if (!content) return [];
  return content
    .split("\n")
    .filter((line) => /^## /.test(line))
    .map((line) => {
      const text = line.replace(/^## /, "").trim();
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      return { text, id };
    });
}

function ReadingProgressBar({ accent }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollY / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent"
      style={{ pointerEvents: "none" }}
    >
      <div
        className="h-full transition-all duration-75"
        style={{
          width: `${progress}%`,
          background: `linear-gradient(to right, ${accent}, ${accent}cc)`,
          boxShadow: `0 0 8px ${accent}80`,
        }}
      />
    </div>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  return (
    <button
      id="blog-back-to-top"
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
      className={`fixed bottom-8 right-6 z-40 w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      } bg-black/80 backdrop-blur-md border-gray-700/60 text-gray-300 hover:text-white hover:border-cyan-500/50`}
      aria-label="Back to top"
    >
      ↑
    </button>
  );
}

function TocSidebar({ toc, accent }) {
  const [activeId, setActiveId] = useState(toc[0]?.id || "");

  useEffect(() => {
    const headings = toc.map((item) =>
      document.getElementById(`toc-${item.id}`)
    ).filter(Boolean);

    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id.replace("toc-", ""));
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );

    headings.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [toc]);

  if (toc.length === 0) return null;

  return (
    <nav className="sticky top-28 flex flex-col gap-1" aria-label="Table of contents">
      <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 px-2">
        On this page
      </p>
      {toc.map((item) => (
        <a
          key={item.id}
          href={`#toc-${item.id}`}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById(`toc-${item.id}`)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
          }}
          aria-current={activeId === item.id ? "location" : undefined}
          className={`toc-link px-3 py-1.5 rounded-lg text-sm transition-all duration-200 leading-snug ${
            activeId === item.id
              ? "font-semibold"
              : "text-gray-400 hover:text-gray-300"
          }`}
          style={
            activeId === item.id
              ? {
                  color: accent,
                  background: `${accent}12`,
                  borderLeft: `2px solid ${accent}`,
                }
              : { borderLeft: "2px solid transparent" }
          }
        >
          {item.text}
        </a>
      ))}
    </nav>
  );
}

function ShareBar() {
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Share</span>
      <button
        id="blog-copy-link"
        onClick={copyLink}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-700/60 text-xs text-gray-400 hover:text-white hover:border-cyan-500/40 transition-all duration-200"
      >
        {copied ? (
          <span className="text-green-400">✓ Copied!</span>
        ) : (
          <>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Copy link
          </>
        )}
      </button>
    </div>
  );
}

// Augmented markdown renderer that injects ids onto H2s for TOC
function TocAwareMarkdownRenderer({ content, toc }) {
  // We render via MarkdownRenderer, but inject id attributes via a post-render effect
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || toc.length === 0) return;
    const h2s = ref.current.querySelectorAll("h2");
    h2s.forEach((el, i) => {
      if (toc[i]) el.id = `toc-${toc[i].id}`;
    });
  }, [content, toc]);

  return (
    <div ref={ref}>
      <MarkdownRenderer content={content} />
    </div>
  );
}

function BlogDetail() {
  const { slug } = useParams();

  const { data: blogs, loading: loadingBlogs, error: blogsError } = useFetch(
    `${import.meta.env.BASE_URL}data/blogs/index.json`
  );

  const blogIndex = blogs?.findIndex((b) => b.slug === slug);
  const blog = blogIndex !== undefined && blogIndex >= 0 ? blogs[blogIndex] : null;

  const { data: blogContent, loading: loadingContent } = useFetch(
    blog ? `${import.meta.env.BASE_URL}data/blogs/${slug}.md` : null,
    true
  );


  const prevPost = blogs && blogIndex > 0 ? blogs[blogIndex - 1] : null;
  const nextPost = blogs && blogIndex < blogs.length - 1 ? blogs[blogIndex + 1] : null;

  useSeo(blog ? blogMeta(blog) : null);

  const navigate = useNavigate();
  // Jump between the article's sections (h2s)
  const jumpSection = (dir) => {
    const heads = [...document.querySelectorAll('h2[id^="toc-"]')];
    const target = dir > 0
      ? heads.find((h) => h.getBoundingClientRect().top > 120)
      : [...heads].reverse().find((h) => h.getBoundingClientRect().top < 80);
    if (!target) {
      // before the first section (or after the last): "previous" goes to the top of the article
      if (dir < 0) window.scrollTo({ top: 0, behavior: scrollBehavior() });
      return;
    }
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 100, behavior: scrollBehavior() });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  useShortcuts("blog-detail", [
    { keys: ["j"], label: "Next section", group: "This page", run: () => jumpSection(1) },
    { keys: ["k"], label: "Previous section", group: "This page", run: () => jumpSection(-1) },
    { keys: ["]"], label: "Older post", group: "This page", run: () => nextPost && navigate(`/blogs/${nextPost.slug}`) },
    { keys: ["["], label: "Newer post", group: "This page", run: () => prevPost && navigate(`/blogs/${prevPost.slug}`) },
  ]);

  // The hero already shows the title (as the page <h1>), so drop the markdown's own leading "# Title"
  const bodyContent = blogContent?.replace(/^\s*# .*\n+/, "");
  const toc = parseToc(bodyContent);

  // Related posts: other posts that share the most tags (internal linking for readers and crawlers)
  const related = (blogs ?? [])
    .filter((b) => b.slug !== slug && b.slug !== prevPost?.slug && b.slug !== nextPost?.slug)
    .map((b) => ({ b, score: b.tags?.filter((t) => blog?.tags?.includes(t)).length ?? 0 }))
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((x) => x.b);
  const accent = getAccent(blog?.tags);
  const heroGradient = getHeroGradient(blog?.tags);

  // ── Phase 1: wait for blogs index ─────────────────────────────────────
  if (loadingBlogs) {
    return (
      <div className="w-full max-w-6xl mx-auto animate-in pb-16 text-left">
        <ReadingProgressBar accent="#06b6d4" />
        <div className="mb-8 flex justify-start">
          <Link to="/blogs" className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors group">
            <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
            Back to Blogs
          </Link>
        </div>
        <div className="rounded-2xl overflow-hidden border border-gray-800/60 animate-pulse">
          <div className="h-64 bg-gray-800/60" />
          <div className="p-8 flex flex-col gap-4">
            <div className="h-6 w-1/3 bg-gray-700/60 rounded" />
            <div className="h-8 w-2/3 bg-gray-700/50 rounded" />
            <div className="h-4 w-1/4 bg-gray-700/40 rounded" />
          </div>
        </div>
      </div>
    );
  }

  // ── Phase 2: blogs loaded — check slug is valid ──────────────────────────
  if (blogsError || !blog) {
    return <Navigate to="/blogs" replace />;
  }

  // ── Phase 3: wait for markdown content ──────────────────────────────────
  if (loadingContent) {
    return (
      <div className="w-full max-w-6xl mx-auto animate-in pb-16 text-left">
        <ReadingProgressBar accent={accent} />
        <div className="mb-8 flex justify-start">
          <Link to="/blogs" className="inline-flex items-center gap-2 font-medium transition-colors group" style={{ color: accent }}>
            <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
            Back to Blogs
          </Link>
        </div>
        <div className="rounded-2xl overflow-hidden border border-gray-800/60 animate-pulse">
          <div className="h-64 bg-gray-800/60" />
          <div className="p-8 flex flex-col gap-4">
            <div className="h-6 w-1/3 bg-gray-700/60 rounded" />
            <div className="h-8 w-2/3 bg-gray-700/50 rounded" />
            <div className="h-4 w-1/4 bg-gray-700/40 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <ReadingProgressBar accent={accent} />
      <BackToTop />

      <div className="w-full max-w-6xl mx-auto animate-in pb-16 text-left">

        {/* ── Back button ─────────────────────────────────────────────── */}
        <div className="mb-8 flex justify-start">
          <Link
            to="/blogs"
            id="blog-back-link"
            className="inline-flex items-center gap-2 font-medium transition-all group"
            style={{ color: accent }}
          >
            <span className="transform group-hover:-translate-x-1 transition-transform">←</span>
            Back to Blogs
          </Link>
        </div>

        {/* ── Hero banner ─────────────────────────────────────────────── */}
        <div
          className="relative rounded-2xl overflow-hidden mb-10 border border-gray-800/40 h-64 sm:h-72"
          style={{ background: heroGradient }}
        >
          {/* Background Layer */}
          {blog.coverImage ? (
            <img
              src={`${import.meta.env.BASE_URL}${blog.coverImage}`}
              alt={`Cover illustration for "${blog.title}"`}
              width="1200"
              height="630"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover opacity-60 pointer-events-none"
            />
          ) : (
            <div className="absolute inset-0 pointer-events-none">
              {/* Decorative elements */}
              <div className="absolute inset-0"
                style={{
                  backgroundImage: `radial-gradient(circle at 15% 50%, ${accent}40 0%, transparent 55%),
                                    radial-gradient(circle at 85% 20%, ${accent}25 0%, transparent 45%)`,
                }}
              />
              <div className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `linear-gradient(${accent}33 1px, transparent 1px),
                                    linear-gradient(90deg, ${accent}33 1px, transparent 1px)`,
                  backgroundSize: "40px 40px",
                }}
              />
              {/* Floating decorative circles */}
              <div className="absolute top-8 right-12 w-32 h-32 rounded-full opacity-10"
                style={{ background: accent, filter: "blur(40px)" }} />
              <div className="absolute bottom-4 left-16 w-20 h-20 rounded-full opacity-10"
                style={{ background: accent, filter: "blur(24px)" }} />
            </div>
          )}

          {/* Hero content overlay - absolute layout with smaller text sizes to prevent overflow */}
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-6 overflow-hidden"
            style={{
              background: "linear-gradient(to top, rgba(5,10,20,0.98) 0%, rgba(5,10,20,0.7) 60%, rgba(5,10,20,0.2) 90%, transparent 100%)",
            }}
          >
            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-2.5 flex-shrink-0">
              {blog.tags?.map((tag, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest"
                  style={{
                    background: `${TAG_COLORS[tag] || accent}18`,
                    color: TAG_COLORS[tag] || accent,
                    border: `1px solid ${TAG_COLORS[tag] || accent}40`,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Title - scaled down font size & hardcoded line-clamp to prevent overflow on mobile */}
            <h1
              className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight mb-3 font-display overflow-hidden text-ellipsis"
              style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}
            >
              {blog.title}
            </h1>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
              <span className="font-medium text-gray-300">Mani Prakash</span>
              <span className="text-gray-400">·</span>
              <time dateTime={blog.published}>{blog.date}</time>
              {blog.updated && blog.updated !== blog.published && (
                <>
                  <span className="text-gray-400" aria-hidden="true">·</span>
                  <span>Updated <time dateTime={blog.updated}>{new Date(`${blog.updated}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</time></span>
                </>
              )}
              <span className="text-gray-400">·</span>
              {blog.readTime && (
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {blog.readTime} min read
                </span>
              )}
              <div className="ml-auto">
                <ShareBar />
              </div>
            </div>
          </div>
        </div>

        {/* ── Two-column layout ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

          {/* Main content */}
          <div className="lg:col-span-8">
            <TocAwareMarkdownRenderer content={bodyContent} toc={toc} />

            {/* Author card */}
            <div
              className="mt-12 p-6 rounded-2xl border flex items-start gap-5"
              style={{ borderColor: `${accent}25`, background: `${accent}08` }}
            >
              {/* Avatar */}
              <div
                className="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center text-xl font-bold border-2"
                style={{
                  background: `linear-gradient(135deg, ${accent}30, ${accent}10)`,
                  borderColor: `${accent}50`,
                  color: accent,
                }}
              >
                M
              </div>
              <div className="flex flex-col gap-1">
                <GradientText
                  colors={[accent, "#ffffff", accent]}
                  animationSpeed={8}
                  className="text-base font-bold"
                >
                  Mani Prakash
                </GradientText>
                <p className="text-gray-400 text-sm leading-relaxed">
                  AI/ML Engineer building intelligent systems at the intersection of language models, multi-agent architectures, and production engineering.
                </p>
              </div>
            </div>

            {/* Share row below content */}
            <div className="mt-8 pt-6 border-t border-gray-800/50">
              <ShareBar />
            </div>
          </div>

          {/* Sidebar — TOC */}
          <aside className="hidden lg:block lg:col-span-4">
            <TocSidebar toc={toc} accent={accent} />
          </aside>
        </div>

        {/* ── Prev / Next navigation ─────────────────────────────────── */}
        <div className="mt-16 pt-10 border-t border-gray-800/50">
          <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold mb-6">
            Continue reading
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Previous */}
            {prevPost ? (
              <Link
                to={`/blogs/${prevPost.slug}`}
                id="blog-prev-post"
                className="group flex flex-col gap-2 p-5 rounded-2xl border border-gray-800/60 bg-black/30 hover:bg-black/50 transition-all duration-300 hover:-translate-y-0.5"
                style={{
                  "--hover-border": getAccent(prevPost.tags),
                }}
                onMouseEnter={(e) => {
                  const c = getAccent(prevPost.tags);
                  e.currentTarget.style.borderColor = `${c}40`;
                  e.currentTarget.style.boxShadow = `0 4px 24px -4px ${c}30`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "";
                  e.currentTarget.style.boxShadow = "";
                }}
              >
                <span className="text-xs text-gray-400 flex items-center gap-1.5">
                  <span>←</span> Previous post
                </span>
                <span className="text-sm font-semibold text-white group-hover:text-cyan-200 transition-colors leading-snug">
                  {prevPost.title}
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {prevPost.tags?.slice(0, 2).map((tag, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full"
                      style={{
                        background: `${TAG_COLORS[tag] || "#06b6d4"}15`,
                        color: TAG_COLORS[tag] || "#06b6d4",
                        border: `1px solid ${TAG_COLORS[tag] || "#06b6d4"}35`,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ) : (
              <div />
            )}

            {/* Next */}
            {nextPost ? (
              <Link
                to={`/blogs/${nextPost.slug}`}
                id="blog-next-post"
                className="group flex flex-col gap-2 p-5 rounded-2xl border border-gray-800/60 bg-black/30 hover:bg-black/50 transition-all duration-300 hover:-translate-y-0.5 sm:text-right sm:items-end"
                onMouseEnter={(e) => {
                  const c = getAccent(nextPost.tags);
                  e.currentTarget.style.borderColor = `${c}40`;
                  e.currentTarget.style.boxShadow = `0 4px 24px -4px ${c}30`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "";
                  e.currentTarget.style.boxShadow = "";
                }}
              >
                <span className="text-xs text-gray-400 flex items-center gap-1.5 sm:justify-end">
                  Next post <span>→</span>
                </span>
                <span className="text-sm font-semibold text-white group-hover:text-cyan-200 transition-colors leading-snug">
                  {nextPost.title}
                </span>
                <div className="flex flex-wrap gap-1 mt-1 sm:justify-end">
                  {nextPost.tags?.slice(0, 2).map((tag, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full"
                      style={{
                        background: `${TAG_COLORS[tag] || "#06b6d4"}15`,
                        color: TAG_COLORS[tag] || "#06b6d4",
                        border: `1px solid ${TAG_COLORS[tag] || "#06b6d4"}35`,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ) : (
              <div />
            )}
          </div>

          {/* Related posts */}
          {related.length > 0 && (
            <nav aria-label="Related posts" className="mt-10">
              <h2 className="text-xs text-gray-400 uppercase tracking-widest font-semibold mb-4">Related reading</h2>
              <ul className="flex flex-col gap-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      to={`/blogs/${r.slug}`}
                      className="group flex items-baseline justify-between gap-4 py-2 border-b border-gray-800/50 text-gray-300 hover:text-cyan-300 transition-colors">
                      <span className="font-medium">{r.title}</span>
                      <span className="text-xs text-gray-400 whitespace-nowrap">{r.readTime} min read</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Back to all posts */}
          <div className="flex justify-center mt-8">
            <Link
              to="/blogs"
              id="blog-back-all"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gray-700/60 text-gray-400 hover:text-white hover:border-cyan-500/40 transition-all duration-300 text-sm font-medium"
            >
              <ShinyText text="← All Posts" disabled={false} speed={3} className="text-sm" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default BlogDetail;
