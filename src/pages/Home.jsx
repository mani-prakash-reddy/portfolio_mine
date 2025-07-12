import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { FadeIn, SlideIn, Particles } from "../components/AnimationComponents";
import ProfileCard from "../blocks/Components/ProfileCard/ProfileCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import avatar from "../assets/avatar.jpg";
import { Font } from "three/examples/jsm/Addons.js";

function Home() {
	return (
		<>
			<div className="grid flex grid-rows-4 gap-4 p-4">
				<div className="flex items-center justify-center">
					{" "}
					{/* Profile Card Container */}
					<ProfileCard
						name="MANI"
						title="AI/ML Engineer"
						// handle="mani-prakash"
						status="Open to work"
						contactText="Contact Me"
						// avatarUrl={avatar}
						showUserInfo={true}
						enableTilt={true}
						onContactClick={() => console.log("Contact clicked")}
					/>
				</div>

				<div className="col-span-2 flex items-center justify-start pl-6 pr-4 gap-4">
					{" "}
					{/* Name and subtitle Container */}
					<BlurText
						text="MANI"
						delay={150}
						animateBy="letters"
						direction="top"
						onAnimationComplete={() => console.log("Animation completed!")}
						className="text-2xl person-name"
					/>
					<ShinyText
						text="An AI/ML Engineer"
						disabled={false}
						speed={3}
						className="text-lg text-gray-600 sub-title"
					/>
				</div>
				<div className="col-span-3 row-start-2 about-me-text mb-0">
					{" "}
					{/* about me Container */}
					<ScrambledText
						className="text-sm text-gray-700 leading-relaxed"
						radius={100}
						duration={1.2}
						speed={0.5}
						scrambleChars=".:">
						I am currently an AI/ML Engineer with a year of experience at CDN Software
						Solutions, specializing in developing and deploying NLP models and AI
						agents. Proven ability to improve model performance and automate business
						processes. Proficient in Python, deep learning frameworks (PyTorch,
						TensorFlow), and cloud platforms (AWS). I am involved in all phases of the
						development cycle – from building proof of concept to delivering minimum
						viable products and scaling up production. Seeking a challenging Data
						Scientist/AI-ML Engineer role to leverage expertise in building and scaling
						AI solutions.
					</ScrambledText>
				</div>
				<div className="col-span-3 row-start-3 mt-0">
					{" "}
					{/* Skills Container */}
					<div
						className="text-left font-semibold text-2xl mb-3"
						style={{ fontSize: "4rem" }}>
						Skills
					</div>
					<div className="flex flex-col gap-3 text-left">
						<div className="font-medium text-lg skill-titles">AI/ML Technologies</div>
						<div style={{ padding: "1rem" }}>
							<ShinyText
								text="PyTorch, TensorFlow, LangChain, Hugging Face, Transformers, LLM, ONNX, NLTK, Keras, JAX, YOLO"
								disabled={false}
								speed={3}
								className="text-base text-gray-600"
							/>
						</div>
						<div className="font-medium text-lg mt-3 skill-titles">
							Programming Languages
						</div>
						<div style={{ padding: "1rem" }}>
							<ShinyText
								text="Python, SQL, JavaScript, Shell Scripting"
								disabled={false}
								speed={3}
								className="text-base text-gray-600"
							/>
						</div>
						<div className="font-medium text-lg mt-3 skill-titles">Cloud & DevOps</div>
						<div style={{ padding: "1rem" }}>
							<ShinyText
								text="AWS, Docker, Kubernetes, CI/CD"
								disabled={false}
								speed={3}
								className="text-base text-gray-600"
							/>
						</div>
						<div className="font-medium text-lg mt-3 skill-titles">Databases</div>
						<div style={{ padding: "1rem" }}>
							<ShinyText
								text="ChromaDB, Weaviate, PostgreSQL, MongoDB"
								disabled={false}
								speed={3}
								className="text-base text-gray-600"
							/>
						</div>
						<div className="font-medium text-lg mt-3 skill-titles">
							Data & Analytics
						</div>
						<div style={{ padding: "1rem" }}>
							<ShinyText
								text="PySpark, Kafka, Pandas, NumPy, Matplotlib, Plotly"
								disabled={false}
								speed={3}
								className="text-base text-gray-600"
							/>
						</div>
						<div className="font-medium text-lg mt-3 skill-titles">
							Web Technologies
						</div>
						<div style={{ padding: "1rem" }}>
							<ShinyText
								text="FastAPI, REST APIs, Flask, HTML/CSS"
								disabled={false}
								speed={3}
								className="text-base text-gray-600"
							/>
						</div>
					</div>
				</div>
				<div className="col-start-2 row-start-4">container #5</div>
			</div>
		</>
	);
}

export default Home;
