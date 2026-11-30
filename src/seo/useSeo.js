import { useEffect } from "react";
import { SITE_NAME, OG_IMAGE_SIZE, DEFAULT_IMAGE, assetUrl, pageUrl } from "./site.js";

function upsertMeta(attr, key, content) {
	let el = document.head.querySelector(`meta[${attr}="${key}"]`);
	if (content == null || content === "") {
		el?.remove();
		return;
	}
	if (!el) {
		el = document.createElement("meta");
		el.setAttribute(attr, key);
		document.head.appendChild(el);
	}
	el.setAttribute("content", content);
}

function upsertLink(rel, href) {
	let el = document.head.querySelector(`link[rel="${rel}"]`);
	if (!el) {
		el = document.createElement("link");
		el.setAttribute("rel", rel);
		document.head.appendChild(el);
	}
	el.setAttribute("href", href);
}

/**
 * Keeps <head> in sync with the current route: title, description, canonical, robots,
 * Open Graph / Twitter tags and JSON-LD. Upserts (rather than appends) so it replaces
 * whatever the prerendered HTML shipped with and never leaves duplicates.
 *
 * `meta` comes from src/seo/meta.js. Pass null while data is still loading.
 */
export function useSeo(meta) {
	const key = meta ? JSON.stringify(meta) : "";

	useEffect(() => {
		if (!meta) return;
		const { title, description, path, image = DEFAULT_IMAGE, type = "website", noindex, published, jsonLd } = meta;
		const url = pageUrl(path);
		const imageUrl = assetUrl(image);

		document.title = title;
		upsertMeta("name", "description", description);
		upsertLink("canonical", url);
		upsertMeta("name", "robots", noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1");

		upsertMeta("property", "og:type", type);
		upsertMeta("property", "og:site_name", SITE_NAME);
		upsertMeta("property", "og:title", title);
		upsertMeta("property", "og:description", description);
		upsertMeta("property", "og:url", url);
		upsertMeta("property", "og:image", imageUrl);
		upsertMeta("property", "og:image:width", String(OG_IMAGE_SIZE.width));
		upsertMeta("property", "og:image:height", String(OG_IMAGE_SIZE.height));
		upsertMeta("property", "og:image:alt", title);
		upsertMeta("property", "article:published_time", type === "article" ? published : null);
		upsertMeta("name", "twitter:card", "summary_large_image");
		upsertMeta("name", "twitter:title", title);
		upsertMeta("name", "twitter:description", description);
		upsertMeta("name", "twitter:image", imageUrl);

		let script = document.getElementById("ld-json");
		if (jsonLd) {
			if (!script) {
				script = document.createElement("script");
				script.type = "application/ld+json";
				script.id = "ld-json";
				document.head.appendChild(script);
			}
			script.textContent = JSON.stringify(jsonLd);
		} else {
			script?.remove();
		}
		// `key` captures every field of `meta`, so it is the only dependency we need.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [key]);
}
