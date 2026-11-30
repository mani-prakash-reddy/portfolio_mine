import { useSyncExternalStore } from "react";

// Motion preference: the OS "reduce motion" setting, which the visitor can override on the
// site (button in the footer or the "m" shortcut). Stored as "reduced" | "full".
const KEY = "motion-preference";
const listeners = new Set();
const mq = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

function stored() {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
}

export function prefersReducedMotion() {
	const s = stored();
	if (s === "reduced") return true;
	if (s === "full") return false;
	return !!mq?.matches;
}

function apply() {
	if (typeof document === "undefined") return;
	document.documentElement.dataset.motion = prefersReducedMotion() ? "reduced" : "full";
}

function emit() {
	apply();
	listeners.forEach((l) => l());
}

export function setMotionPreference(value) {
	try {
		if (value) localStorage.setItem(KEY, value);
		else localStorage.removeItem(KEY);
	} catch {
		/* storage unavailable: the choice just won't persist */
	}
	emit();
}

export const toggleMotion = () => setMotionPreference(prefersReducedMotion() ? "full" : "reduced");

mq?.addEventListener?.("change", emit);
apply();

function subscribe(cb) {
	listeners.add(cb);
	return () => listeners.delete(cb);
}

/** True when animations should be minimised. Re-renders when the preference changes. */
export function useReducedMotion() {
	return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}

/** scroll behaviour that honours the preference */
export const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");
