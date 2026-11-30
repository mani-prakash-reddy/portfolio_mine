// schema.org JSON-LD builders. Plain JS, shared by the runtime and the prerender script.
import { SITE_URL, SITE_NAME, PROFILE_IMAGE, assetUrl, pageUrl, DEFAULT_IMAGE } from "./site.js";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function personSchema(personal = {}, experiences = [], education = {}) {
	const current = experiences.find((e) => e.current) ?? experiences[0];
	const school = education.education?.[0];
	return {
		"@type": "Person",
		"@id": PERSON_ID,
		name: personal.fullName ?? SITE_NAME,
		alternateName: ["Mani", "Mani Prakash Reddy G"],
		jobTitle: personal.title ?? "AI/ML Engineer",
		description: personal.description,
		url: `${SITE_URL}/`,
		image: assetUrl(PROFILE_IMAGE),
		sameAs: [personal.github, personal.linkedin].filter(Boolean),
		...(current && {
			worksFor: { "@type": "Organization", name: current.company, url: current.link },
		}),
		...(school && {
			alumniOf: { "@type": "CollegeOrUniversity", name: school.institution, url: school.link },
		}),
		knowsAbout: [
			"Agentic AI", "LangGraph", "Model Context Protocol (MCP)", "Retrieval-Augmented Generation",
			"Multi-agent systems", "Voice AI", "Large language models", "Computer vision", "PyTorch", "Python",
		],
	};
}

export const websiteSchema = () => ({
	"@type": "WebSite",
	"@id": WEBSITE_ID,
	url: `${SITE_URL}/`,
	name: `${SITE_NAME}: AI/ML Engineer`,
	inLanguage: "en",
	publisher: { "@id": PERSON_ID },
});

export const breadcrumbSchema = (items) => ({
	"@type": "BreadcrumbList",
	itemListElement: items.map((it, i) => ({
		"@type": "ListItem",
		position: i + 1,
		name: it.name,
		item: pageUrl(it.path),
	})),
});

export const blogPostSchema = (blog) => ({
	"@type": "BlogPosting",
	"@id": `${pageUrl(`/blogs/${blog.slug}`)}#post`,
	headline: blog.title,
	description: blog.excerpt,
	image: [assetUrl(blog.ogImage ?? blog.coverImage ?? DEFAULT_IMAGE)],
	datePublished: blog.published,
	dateModified: blog.updated ?? blog.published,
	author: { "@id": PERSON_ID },
	publisher: { "@id": PERSON_ID },
	mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl(`/blogs/${blog.slug}`) },
	keywords: (blog.tags ?? []).join(", "),
	articleSection: blog.tags?.[0],
	timeRequired: blog.readTime ? `PT${blog.readTime}M` : undefined,
	inLanguage: "en",
});

export const blogSchema = (blogs = []) => ({
	"@type": "Blog",
	"@id": `${pageUrl("/blogs")}#blog`,
	url: pageUrl("/blogs"),
	name: `${SITE_NAME}'s Blog: AI agents, RAG and LLMs in production`,
	author: { "@id": PERSON_ID },
	blogPost: blogs.map((b) => ({
		"@type": "BlogPosting",
		headline: b.title,
		url: pageUrl(`/blogs/${b.slug}`),
		datePublished: b.published,
		image: assetUrl(b.ogImage ?? b.coverImage ?? DEFAULT_IMAGE),
	})),
});

export const projectSchema = (project) => ({
	"@type": project.published ? "ScholarlyArticle" : "CreativeWork",
	"@id": `${pageUrl(`/project/${project.id}`)}#project`,
	name: project.title,
	headline: project.title,
	description: project.description,
	url: pageUrl(`/project/${project.id}`),
	author: { "@id": PERSON_ID },
	keywords: project.techStack,
	inLanguage: "en",
});

export const collectionSchema = (name, description, path, items = []) => ({
	"@type": "CollectionPage",
	name,
	description,
	url: pageUrl(path),
	isPartOf: { "@id": WEBSITE_ID },
	mainEntity: {
		"@type": "ItemList",
		itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: it.url, name: it.name })),
	},
});

/** Wraps nodes in a single @graph document. */
export const graph = (...nodes) => ({ "@context": "https://schema.org", "@graph": nodes.flat().filter(Boolean) });
