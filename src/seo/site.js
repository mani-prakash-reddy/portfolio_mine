// Site-wide SEO constants. Plain JS (no browser APIs) so the build-time prerender
// script can import this file too.
export const SITE_URL = "https://mani.is-a.dev"; // keep in sync with /CNAME
export const SITE_NAME = "Mani Prakash Reddy";
export const SITE_TAGLINE = "AI/ML Engineer";
export const DEFAULT_IMAGE = "images/og-default.jpg";
export const PROFILE_IMAGE = "images/mani.jpg";
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

/** Absolute URL for a site asset such as "images/og-default.jpg". */
export const assetUrl = (path) => `${SITE_URL}/${String(path).replace(/^\/+/, "")}`;

/** Canonical page URL. GitHub Pages serves folders with a trailing slash, so we use it everywhere. */
export const pageUrl = (path = "/") => {
	if (path === "/" || path === "") return `${SITE_URL}/`;
	return `${SITE_URL}/${path.replace(/^\/+|\/+$/g, "")}/`;
};

const SUFFIX = ` | ${SITE_NAME}`;
/** Appends the brand to a title unless that would push it past ~65 characters. */
export const withBrand = (title) => (title.length + SUFFIX.length <= 65 ? `${title}${SUFFIX}` : title);

/** Trim to a meta-description-friendly length on a word boundary. */
export const clip = (text = "", max = 158) => {
	const t = text.replace(/\s+/g, " ").trim();
	if (t.length <= max) return t;
	return `${t.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
};

/** "Health AI | Voice agent" -> "Health AI: Voice agent" */
export const cleanTitle = (t = "") => t.replace(/\s*\|\s*/g, ": ");
