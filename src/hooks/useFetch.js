import { useState, useEffect } from "react";

// Resolved data cache — persists for the session
const cache = new Map();

// In-flight promise cache — deduplicates concurrent requests for the same URL.
// Without this, two components mounting simultaneously would both see cache.has(url)
// as false and fire separate fetches before either one resolves.
const inFlight = new Map();

/**
 * useFetch — fetches a JSON file and caches the result.
 * Guarantees at most ONE network request per URL per session,
 * even when multiple components call it with the same URL at the same time.
 *
 * @param {string|null} url - Path to the JSON file, e.g. "/data/projects/index.json"
 * @returns {{ data: any, loading: boolean, error: string|null }}
 */
export function useFetch(url, isText = false) {
	if (import.meta?.env?.DEV) {
		console.debug("[useFetch] hook called", { url, isText, cached: cache.has(url) });
	}
	const [data, setData] = useState(cache.has(url) ? cache.get(url) : null);
	const [loading, setLoading] = useState(!!url && !cache.has(url));
	const [error, setError] = useState(null);

	useEffect(() => {
		if (!url) return;

		// Already resolved — serve from cache immediately
		if (cache.has(url)) {
			setData(cache.get(url));
			setLoading(false);
			return;
		}

		let cancelled = false;
		setLoading(true);
		setError(null);

		// Reuse the existing in-flight promise if a concurrent caller already
		// started a fetch for this URL, otherwise create a new one.
		let promise = inFlight.get(url);
		if (!promise) {
			promise = fetch(url)
				.then((res) => {
					if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
					return isText ? res.text() : res.json();
				})
				.then((parsedData) => {
					if (import.meta?.env?.DEV) console.debug("[useFetch] fetched", url, parsedData);
					cache.set(url, parsedData);
					inFlight.delete(url);
					return parsedData;
				})
				.catch((err) => {
					if (import.meta?.env?.DEV) console.error("[useFetch] fetch error", url, err);
					inFlight.delete(url);
					throw err;
				});
			inFlight.set(url, promise);
		}

		promise
			.then((parsedData) => {
				if (cancelled) return;
				setData(parsedData);
				setLoading(false);
			})
			.catch((err) => {
				if (cancelled) return;
				console.error("[useFetch]", err);
				setError(err.message);
				setLoading(false);
			});

		return () => {
			cancelled = true;
		};
	}, [url]);

	return { data, loading, error };
}
