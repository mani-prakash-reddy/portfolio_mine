import { Link } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import NewTab from "./NewTab";
import { openShortcuts } from "../lib/shortcuts";
import { toggleMotion, useReducedMotion } from "../lib/motion";

const links = [
	{ label: "Home", to: "/" },
	{ label: "Skills", to: "/skills" },
	{ label: "Projects", to: "/projects" },
	{ label: "Blogs", to: "/blogs" },
	{ label: "Contact", to: "/contact" },
];

function Footer() {
	const { data: info } = useFetch(`${import.meta.env.BASE_URL}data/personal.json`);
	const year = new Date().getFullYear();
	const reduced = useReducedMotion();

	return (
		<footer className="w-full border-t border-white/15 bg-gradient-to-b from-white/[0.06] to-black/50 backdrop-blur-md mt-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row items-center justify-between gap-6 text-sm text-gray-400">
				<p>© {year} {(info?.fullName ?? "Mani Prakash Reddy G.").replace(/\.$/, "")}. Built with React, Three.js &amp; Tailwind.</p>
				<nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
					{links.map((l) => (
						<Link key={l.to} to={l.to} className="hover:text-cyan-300 transition-colors">
							{l.label}
						</Link>
					))}
					{info?.github && (
						<a href={info.github} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300 transition-colors">
							GitHub<NewTab />
						</a>
					)}
					{info?.linkedin && (
						<a href={info.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300 transition-colors">
							LinkedIn<NewTab />
						</a>
					)}
				</nav>
				<div className="flex items-center gap-2">
					<button type="button" onClick={openShortcuts} className="btn-metal-ghost btn-sm !rounded-lg">
						Keyboard shortcuts <kbd className="ml-1 rounded border border-gray-600 px-1.5 font-mono">?</kbd>
					</button>
					<button type="button" onClick={toggleMotion} aria-pressed={reduced} className="btn-metal-ghost btn-sm !rounded-lg">
						Reduce motion
					</button>
				</div>
			</div>
		</footer>
	);
}

export default Footer;
