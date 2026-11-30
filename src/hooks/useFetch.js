import { useState, useEffect } from "react";

// Resolved data cache — persists for the session
const cache = new Map();

// In-flight promise cache — deduplicates concurrent requests for the same URL,
// so components mounting at the same time share one network request.
const inFlight = new Map();

function load(url, isText) {
	let promise = inFlight.get(url);
	if (!promise) {
		promise = fetch(url)
			.then((res) => {
				if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
				return isText ? res.text() : res.json();
			})
			.then((parsed) => {
				cache.set(url, parsed);
				return parsed;
			})
			.finally(() => inFlight.delete(url));
		inFlight.set(url, promise);
	}
	return promise;
}

/**
 * useFetch — fetches a JSON (or text) file and caches the result.
 * At most ONE network request per URL per session.
 *
 * @param {string|null} url - e.g. "/data/projects/index.json"; null disables the hook
 * @param {boolean} isText - parse the body as text instead of JSON
 * @returns {{ data: any, loading: boolean, error: string|null }}
 */
export function useFetch(url, isText = false) {
	// Result of the last network round-trip, tagged with its url so a stale
	// result is never shown after the url changes.
	const [result, setResult] = useState({ url: null, data: null, error: null });

	useEffect(() => {
		if (!url || cache.has(url)) return;
		let cancelled = false;

		load(url, isText)
			.then((data) => {
				if (!cancelled) setResult({ url, data, error: null });
			})
			.catch((err) => {
				console.error("[useFetch]", err);
				if (!cancelled) setResult({ url, data: null, error: err.message });
			});

		return () => {
			cancelled = true;
		};
	}, [url, isText]);

	if (!url) return { data: null, loading: false, error: null };
	if (cache.has(url)) return { data: cache.get(url), loading: false, error: null };
	if (result.url === url) {
		return { data: result.data, loading: false, error: result.error };
	}
	return { data: null, loading: true, error: null };
}
