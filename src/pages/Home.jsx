import ProfileCard from "../blocks/Components/ProfileCard/ProfileCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import avatar from "../assets/avatar.jpg";

function Home() {
	return (
		<>
			<div className="flex flex-col gap-2 p-2 sm:p-4 cursor-default">
				<div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 mb-6">
					{/* Profile Card Container */}
					<div className="flex justify-center flex-shrink-0 sm:mx-26">
						<ProfileCard
							name="MANI"
							title="AI/ML Engineer"
							handle="mani-prakash"
							status="Open to work"
							contactText="Contact Me"
							// avatarUrl={avatar}
							showUserInfo={true}
							enableTilt={true}
							onContactClick={() => console.log("Contact clicked")}
						/>
					</div>

					{/* Name and subtitle Container */}
					<div className="flex flex-col lg:flex-row gap-3 lg:gap-6 text-left flex-grow min-w-0 items-center lg:items-end">
						<div className="">
							<BlurText
								text="MANI"
								delay={150}
								animateBy="letters"
								direction="top"
								onAnimationComplete={() => console.log("Animation completed!")}
								className="text-[6rem] sm:text-[9rem] lg:text-[10rem] font-bold person-name sm:ml-[6rem]"
							/>
						</div>
						<div className="sm:mb-12">
							<ShinyText
								text="An AI/ML Engineer"
								disabled={false}
								speed={3}
								className="text-xl sm:text-2xl lg:text-3xl text-gray-600 font-medium"
							/>
						</div>
					</div>
				</div>
				<div className="mb-2 px-2 sm:px-0 text-left">
					{/* about me Container */}
					<ScrambledText
						className="text-xs sm:text-sm text-gray-400 leading-relaxed text-left lg:mx-6 mb-8"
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
				<div className="mt-0 px-2 sm:px-0 lg:mx-6">
					{/* Skills Container */}
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl mb-3 ">
						Skills
					</div>
					<div className="flex flex-col gap-2 sm:gap-3 text-left">
						<div className="font-medium text-base sm:text-lg lg:text-2xl skill-titles">
							AI/ML Technologies
						</div>
						<div className="px-2 sm:px-4">
							<ShinyText
								text="PyTorch, TensorFlow, LangChain, Hugging Face, Transformers, LLM, ONNX, NLTK, Keras, JAX, YOLO"
								disabled={false}
								speed={3}
								className="text-sm sm:text-base lg:text-lg text-gray-600"
							/>
						</div>
						<div className="font-medium text-base sm:text-lg mt-2 sm:mt-3 lg:text-2xl skill-titles">
							Programming Languages
						</div>
						<div className="px-2 sm:px-4">
							<ShinyText
								text="Python, SQL, JavaScript, Shell Scripting"
								disabled={false}
								speed={3}
								className="text-sm sm:text-base lg:text-lg text-gray-600"
							/>
						</div>
						<div className="font-medium text-base sm:text-lg mt-2 sm:mt-3 lg:text-2xl skill-titles">
							Cloud & DevOps
						</div>
						<div className="px-2 sm:px-4">
							<ShinyText
								text="AWS, Docker, Kubernetes, CI/CD"
								disabled={false}
								speed={3}
								className="text-sm sm:text-base lg:text-lg text-gray-600"
							/>
						</div>
						<div className="font-medium text-base sm:text-lg mt-2 sm:mt-3 lg:text-2xl skill-titles">
							Databases
						</div>
						<div className="px-2 sm:px-4">
							<ShinyText
								text="ChromaDB, Weaviate, PostgreSQL, MongoDB"
								disabled={false}
								speed={3}
								className="text-sm sm:text-base lg:text-lg text-gray-600"
							/>
						</div>
						<div className="font-medium text-base sm:text-lg mt-2 sm:mt-3 lg:text-2xl skill-titles">
							Data & Analytics
						</div>
						<div className="px-2 sm:px-4">
							<ShinyText
								text="PySpark, Kafka, Pandas, NumPy, Matplotlib, Plotly"
								disabled={false}
								speed={3}
								className="text-sm sm:text-base lg:text-lg text-gray-600"
							/>
						</div>
						<div className="font-medium text-base sm:text-lg mt-2 sm:mt-3 lg:text-2xl skill-titles">
							Web Technologies
						</div>
						<div className="px-2 sm:px-4">
							<ShinyText
								text="FastAPI, REST APIs, Flask, HTML/CSS"
								disabled={false}
								speed={3}
								className="text-sm sm:text-base lg:text-lg text-gray-600"
							/>
						</div>
					</div>
				</div>
				<div className="mt-4">container #5</div>
				<div className="mt-4">container #6</div>
			</div>
		</>
	);
}

export default Home;
