import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Skills from "./pages/Skills";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import "./App.css";
import Beams from "./blocks/Backgrounds/Beams/Beams.jsx";
import ClickSpark from "./blocks/Animations/ClickSpark/ClickSpark.jsx";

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
				<div style={{ position: "sticky", zIndex: 1 }}>
					{/* <PrimeReactProvider> */}
					<Router basename={import.meta.env.BASE_URL}>
						<Navbar />
						<div className=" ">
							{" "}
							{/* Increased padding to account for floating navbar */}
							<Routes>
								<Route path="/" element={<Home />} />
								<Route path="/resume" element={<ResumeRedirect />} />
								<Route path="/skills" element={<Skills />} />
								<Route path="/projects" element={<Projects />} />
								<Route path="/contact" element={<Contact />} />
								<Route path="*" element={<Navigate to="/" replace />} />
							</Routes>
						</div>
					</Router>
				</div>
			</ClickSpark>
		</>
	);
}

export default App;
