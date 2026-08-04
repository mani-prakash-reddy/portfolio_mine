import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Skills from "./pages/Skills";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import ProjectDetail from "./pages/ProjectDetail";
import Blogs from "./pages/Blogs";
import BlogDetail from "./pages/BlogDetail";
import "./App.css";
import Beams from "./blocks/Backgrounds/Beams/Beams.jsx";
import ClickSpark from "./blocks/Animations/ClickSpark/ClickSpark.jsx";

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

function App() {
	return (
		<>
			{/* Beams background as fixed, full-screen, behind all content */}
			<div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
				<Beams
					beamWidth={2}
					beamHeight={18}
					beamNumber={16}
					lightColor="#ffffff"
					speed={2}
					noiseIntensity={1.75}
					scale={0.2}
					rotation={30}
				/>
			</div>
			{/* App content above the background, wrapped in ClickSpark */}
			<ClickSpark
				sparkColor="#fff"
				sparkSize={10}
				sparkRadius={15}
				sparkCount={8}
				duration={400}>
				<div className="min-h-screen flex flex-col relative z-10">
					{/* <PrimeReactProvider> */}
					<Router basename={import.meta.env.BASE_URL}>
						<ScrollToTop />
						<Navbar />
						<main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-12">
							<Routes>
								<Route path="/" element={<Home />} />
								<Route path="/resume" element={<ResumeRedirect />} />
								<Route path="/skills" element={<Skills />} />
								<Route path="/projects" element={<Projects />} />
								<Route path="/project/:id" element={<ProjectDetail />} />
								<Route path="/blogs" element={<Blogs />} />
								<Route path="/blogs/:slug" element={<BlogDetail />} />
								<Route path="/contact" element={<Contact />} />
								<Route path="*" element={<Navigate to="/" replace />} />
							</Routes>
						</main>
					</Router>
				</div>
			</ClickSpark>
		</>
	);
}

export default App;
