import { useEffect, useRef } from "react";

// A tiny registry so the global shortcut handler and the help dialog know about both
// site-wide shortcuts and the ones a particular page registers while it is mounted.
const registry = new Map();
const listeners = new Set();
let snapshot = [];

function emit() {
	snapshot = [...registry.values()].flat();
	listeners.forEach((l) => l());
}

export function registerShortcuts(id, list) {
	registry.set(id, list);
	emit();
	return () => {
		registry.delete(id);
		emit();
	};
}

export const getShortcuts = () => snapshot;

export function subscribeShortcuts(cb) {
	listeners.add(cb);
	return () => listeners.delete(cb);
}

/**
 * Register page-specific shortcuts while a component is mounted.
 * list: [{ keys: ["j"], label: "Next section", group: "This page", run(event) }]
 * The `run` functions may change every render; the latest ones are always used.
 */
export function useShortcuts(id, list) {
	const latest = useRef(list);
	useEffect(() => {
		latest.current = list;
	});
	useEffect(
		() => registerShortcuts(id, list.map((s, i) => ({ ...s, run: (e) => latest.current[i]?.run(e) }))),
		// Keys and labels are static per page; only the `run` closures change, via `latest`.
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[id],
	);
}

export const OPEN_SHORTCUTS_EVENT = "open-shortcuts-dialog";
/** Open the shortcuts help dialog from anywhere (used by the footer button). */
export const openShortcuts = () => window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT));

export const isTypingTarget = (el) =>
	!!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
