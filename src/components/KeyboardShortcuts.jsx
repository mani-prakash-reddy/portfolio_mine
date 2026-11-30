import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { getShortcuts, subscribeShortcuts, registerShortcuts, isTypingTarget, OPEN_SHORTCUTS_EVENT } from "../lib/shortcuts";
import { toggleMotion, scrollBehavior } from "../lib/motion";

const Kbd = ({ children }) => (
	<kbd className="inline-flex min-w-[1.75rem] items-center justify-center rounded-md border border-gray-600 bg-gray-800 px-2 py-1 font-mono text-xs font-semibold text-gray-100 shadow-[0_2px_0_rgba(0,0,0,0.5)]">
		{children}
	</kbd>
);

const KEY_LABEL = { Escape: "Esc" };

function Dialog({ shortcuts, onClose }) {
	const ref = useRef(null);

	useEffect(() => {
		const opener = document.activeElement;
		ref.current?.focus();
		const onKey = (e) => {
			if (e.key === "Escape") {
				e.preventDefault();
				onClose();
			} else if (e.key === "Tab") {
				// keep keyboard focus inside the dialog
				const focusable = ref.current?.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
				if (!focusable?.length) return;
				const first = focusable[0];
				const last = focusable[focusable.length - 1];
				if (e.shiftKey && document.activeElement === first) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener("keydown", onKey);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = prevOverflow;
			opener?.focus?.();
		};
	}, [onClose]);

	const groups = shortcuts.reduce((acc, s) => {
		(acc[s.group ?? "General"] ||= []).push(s);
		return acc;
	}, {});
	const order = ["Go to", "General", ...Object.keys(groups).filter((g) => !["Go to", "General"].includes(g))];

	return (
		<div className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
			<div ref={ref} role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" tabIndex={-1} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-700 bg-[#0d1424] p-6 text-left shadow-2xl outline-none">
				<div className="mb-5 flex items-start justify-between gap-4">
					<div>
						<h2 id="shortcuts-title" className="font-display text-2xl font-bold text-white">Keyboard shortcuts</h2>
						<p className="mt-1 text-sm text-gray-400">Shortcuts are paused while you type in a field.</p>
					</div>
					<button type="button" onClick={onClose} className="rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-300 hover:border-cyan-500/50 hover:text-white">
						Close <span className="sr-only">shortcuts dialog</span>
					</button>
				</div>
				<div className="grid gap-6 sm:grid-cols-2">
					{order.filter((g) => groups[g]).map((g) => (
						<section key={g} aria-labelledby={`sc-${g.replace(/\W/g, "")}`}>
							<h3 id={`sc-${g.replace(/\W/g, "")}`} className="mb-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">{g}</h3>
							<ul className="flex flex-col gap-2">
								{groups[g].map((s) => (
									<li key={s.keys.join("+") + s.label} className="flex items-center justify-between gap-3 text-sm text-gray-200">
										<span>{s.label}</span>
										<span className="flex items-center gap-1.5 whitespace-nowrap">
											{s.keys.map((k, i) => (
												<span key={k + i} className="flex items-center gap-1.5">
													{i > 0 && <span className="text-xs text-gray-400">then</span>}
													<Kbd>{KEY_LABEL[k] ?? k}</Kbd>
												</span>
											))}
										</span>
									</li>
								))}
							</ul>
						</section>
					))}
				</div>
			</div>
		</div>
	);
}

/**
 * Site-wide keyboard shortcuts + the help dialog.
 *   ?  help      g then h/s/p/b/c/r  navigate      m  reduce motion      t  top
 * Page-specific shortcuts are added with useShortcuts() from src/lib/shortcuts.js.
 */
export default function KeyboardShortcuts() {
	const navigate = useNavigate();
	const [open, setOpen] = useState(false);
	const [chord, setChord] = useState(false);
	const chordRef = useRef(null);
	const timer = useRef(null);
	const shortcuts = useSyncExternalStore(subscribeShortcuts, getShortcuts, () => []);

	useEffect(() => {
		const go = (path) => () => navigate(path);
		return registerShortcuts("global", [
			{ keys: ["g", "h"], label: "Home", group: "Go to", run: go("/") },
			{ keys: ["g", "s"], label: "Skills", group: "Go to", run: go("/skills") },
			{ keys: ["g", "p"], label: "Projects", group: "Go to", run: go("/projects") },
			{ keys: ["g", "b"], label: "Blogs", group: "Go to", run: go("/blogs") },
			{ keys: ["g", "c"], label: "Contact", group: "Go to", run: go("/contact") },
			{ keys: ["g", "r"], label: "Resume (PDF)", group: "Go to", run: () => window.open(`${import.meta.env.BASE_URL}Mani_Prakash_AI_ML_Engineer.pdf`, "_blank", "noopener") },
			{ keys: ["?"], label: "Show this help", group: "General", run: () => setOpen(true) },
			{ keys: ["m"], label: "Reduce / restore motion", group: "General", run: toggleMotion },
			{ keys: ["t"], label: "Scroll to top", group: "General", run: () => window.scrollTo({ top: 0, behavior: scrollBehavior() }) },
		]);
	}, [navigate]);

	useEffect(() => {
		const openHandler = () => setOpen(true);
		window.addEventListener(OPEN_SHORTCUTS_EVENT, openHandler);
		return () => window.removeEventListener(OPEN_SHORTCUTS_EVENT, openHandler);
	}, []);

	useEffect(() => {
		if (open) return; // the dialog handles its own keys
		const clear = () => {
			chordRef.current = null;
			setChord(false);
			clearTimeout(timer.current);
		};
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || isTypingTarget(e.target)) return;
			const key = e.key.length === 1 ? e.key : e.key; // keep "?" and "[" as typed
			const list = getShortcuts();

			if (chordRef.current) {
				const match = [...list].reverse().find((s) => s.keys.length === 2 && s.keys[0] === chordRef.current && s.keys[1] === key.toLowerCase());
				clear();
				if (match) {
					e.preventDefault();
					match.run(e);
				}
				return;
			}
			const single = [...list].reverse().find((s) => s.keys.length === 1 && s.keys[0] === key);
			if (single) {
				e.preventDefault();
				single.run(e);
				return;
			}
			if (list.some((s) => s.keys.length === 2 && s.keys[0] === key)) {
				e.preventDefault();
				chordRef.current = key;
				setChord(true);
				timer.current = setTimeout(clear, 1500);
			}
		};
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("keydown", onKey);
			clearTimeout(timer.current);
		};
	}, [open]);

	const goTo = shortcuts.filter((s) => s.group === "Go to");

	return (
		<>
			{chord && (
				<div role="status" className="fixed bottom-4 left-4 z-[10000] flex flex-wrap items-center gap-2 rounded-xl border border-gray-700 bg-[#0d1424]/95 px-3 py-2 text-xs text-gray-200 shadow-xl">
					<span className="font-semibold text-cyan-300">Go to</span>
					{goTo.map((s) => (
						<span key={s.label} className="flex items-center gap-1"><Kbd>{s.keys[1]}</Kbd> {s.label.split(" ")[0]}</span>
					))}
				</div>
			)}
			{open && <Dialog shortcuts={shortcuts} onClose={() => setOpen(false)} />}
		</>
	);
}
