import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { useSeo } from "./seo/useSeo";
import { notFoundMeta } from "./seo/meta";
import KeyboardShortcuts from "./components/KeyboardShortcuts";
import { useReducedMotion } from "./lib/motion";
import Home from "./pages/Home";
import "./App.css";
import ClickSpark from "./blocks/Animations/ClickSpark/ClickSpark.jsx";

// Everything except the landing page is split out of the main bundle. Blog /
// project detail pull in mermaid + a syntax highlighter, and Skills pulls in a
// second WebGL scene; none of that should block the first paint.
// three.js + react-three-fiber are the heaviest dependencies; load them after first paint.
const Beams = lazy(() => import("./blocks/Backgrounds/Beams/Beams.jsx"));
const Skills = lazy(() => import("./pages/Skills"));
const Projects = lazy(() => import("./pages/Projects"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const Blogs = lazy(() => import("./pages/Blogs"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const Contact = lazy(() => import("./pages/Contact"));

function ScrollToTop() {
	const { pathname } = useLocation();

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [pathname]);

	return null;
}

function ResumeRedirect() {
	useEffect(() => {
		window.location.replace(`${import.meta.env.BASE_URL}Mani_Prakash_AI_ML_Engineer.pdf`);
	}, []);

	return null;
}

function NotFound() {
	useSeo(notFoundMeta());
	return (
		<div className="flex flex-col items-center justify-center text-center gap-6 py-32 animate-in">
			<p className="text-cyan-400 font-semibold tracking-[0.3em] uppercase text-sm">Error 404</p>
			<h1 className="text-5xl sm:text-7xl font-bold font-display text-white">Page not found</h1>
			<p className="text-gray-400 max-w-md">That page doesn't exist or has moved. Let's get you back on track.</p>
			<Link
				to="/"
				className="btn-metal">
				Back to home
			</Link>
		</div>
	);
}

function PageLoader() {
	return (
		<div className="flex items-center justify-center py-32" role="status" aria-live="polite">
			<span className="h-8 w-8 rounded-full border-2 border-gray-700 border-t-cyan-400 animate-spin" />
			<span className="sr-only">Loading…</span>
		</div>
	);
}

/** True while the tab is visible and the visitor hasn't asked for reduced motion (OS setting or the site toggle). */
function useAnimationsEnabled() {
	const reduced = useReducedMotion();
	const [visible, setVisible] = useState(true);

	useEffect(() => {
		const update = () => setVisible(!document.hidden);
		update();
		document.addEventListener("visibilitychange", update);
		return () => document.removeEventListener("visibilitychange", update);
	}, []);

	return visible && !reduced;
}

/**
 * Single-page apps don't move focus or tell screen readers when the "page" changes.
 * After each navigation, announce the new title and move focus to <main>.
 */
function RouteAnnouncer() {
	const { pathname } = useLocation();
	const first = useRef(true);
	const [message, setMessage] = useState("");

	useEffect(() => {
		if (first.current) {
			first.current = false;
			return;
		}
		const t = setTimeout(() => {
			setMessage(document.title);
			document.getElementById("main")?.focus({ preventScroll: true });
		}, 150);
		return () => clearTimeout(t);
	}, [pathname]);

	return (
		<div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
			{message}
		</div>
	);
}

function Shell() {
	const { pathname } = useLocation();
	const animationsEnabled = useAnimationsEnabled();
	const reduced = useReducedMotion();
	// /skills renders its own full-screen WebGL scene; don't run two at once.
	const isSkills = pathname === "/skills";

	return (
		<MotionConfig reducedMotion={reduced ? "always" : "user"}>
			<a href="#main" className="skip-link">Skip to content</a>
			<KeyboardShortcuts />
			<RouteAnnouncer />

			{/* Animated beams: fixed behind everything, paused when it can't be seen */}
			<div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
				<Suspense fallback={null}>
				<Beams
					beamWidth={2}
					beamHeight={18}
					beamNumber={16}
					lightColor="#ffffff"
					speed={2}
					noiseIntensity={1.75}
					scale={0.2}
					rotation={30}
					paused={!animationsEnabled || isSkills}
				/>
				</Suspense>
				{/* Scrim: keeps bright beams from cutting through body text */}
				<div
					style={{
						position: "absolute",
						inset: 0,
						// A key light from above plus a gentler vignette: the page reads as lit steel, not as shadow
						background:
							"radial-gradient(ellipse 70% 45% at 50% 0%, rgba(214,226,242,0.13), transparent 70%), radial-gradient(ellipse at 50% 40%, rgba(10,10,15,0.0), rgba(8,9,13,0.5) 85%)",
					}}
				/>
			</div>

			<ClickSpark sparkColor="#fff" sparkSize={10} sparkRadius={15} sparkCount={8} duration={400}>
				<div className="min-h-screen flex flex-col relative z-10">
					<ScrollToTop />
					<Navbar />
					<main id="main" tabIndex={-1} className="outline-none flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-12">
						<Suspense fallback={<PageLoader />}>
							<Routes>
								<Route path="/" element={<Home />} />
								<Route path="/resume" element={<ResumeRedirect />} />
								<Route path="/skills" element={<Skills />} />
								<Route path="/projects" element={<Projects />} />
								<Route path="/project/:id" element={<ProjectDetail />} />
								<Route path="/blogs" element={<Blogs />} />
								<Route path="/blogs/:slug" element={<BlogDetail />} />
								<Route path="/contact" element={<Contact />} />
								<Route path="*" element={<NotFound />} />
							</Routes>
						</Suspense>
					</main>
					{!isSkills && <Footer />}
				</div>
			</ClickSpark>
		</MotionConfig>
	);
}

function App() {
	return (
		<Router basename={import.meta.env.BASE_URL}>
			<Shell />
		</Router>
	);
}

export default App;
