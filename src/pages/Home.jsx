import ProfileCard from "../blocks/Components/ProfileCard/ProfileCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import ProjectCard from "../components/ProjectCard.jsx";
import StarBorder from "../blocks/Animations/StarBorder/StarBorder";
import ScrollVelocity from "../blocks/TextAnimations/ScrollVelocity/ScrollVelocity";
import TrueFocus from "../blocks/TextAnimations/TrueFocus/TrueFocus.jsx";
import Magnet from "../blocks/Animations/Magnet/Magnet.jsx";
// import avatar from "../assets/avatar.jpg";
import me from "../assets/me.png";
import { useNavigate } from "react-router-dom";

const name = "MANI";
const title = "AI/ML Engineer";
const handle = "mani-prakash-reddy";
const status = "Open to work";
const contactText = "Hire Me";
const description = `I am currently an AI/ML Engineer with a year of experience at CDN Software Solutions, specializing in developing and deploying NLP models and AI agents. Proven ability to improve model performance and automate business processes. Proficient in Python, deep learning frameworks (PyTorch, TensorFlow), and cloud platforms (AWS). I am involved in all phases of the development cycle – from building proof of concept to delivering minimum viable products and scaling up production. Seeking a challenging Data Scientist/AI-ML Engineer role to leverage expertise in building and scaling AI solutions.`;

const skills = [
	{
		title: "AI/ML Technologies",
		items: [
			"PyTorch",
			"TensorFlow",
			"LangChain",
			"Hugging Face",
			"Transformers",
			"LLM",
			"ONNX",
			"NLTK",
			"Keras",
			"JAX",
			"YOLO",
		],
	},
	{
		title: "Programming Languages",
		items: ["Python", "SQL", "JavaScript", "Shell Scripting"],
	},
	{
		title: "Cloud & DevOps",
		items: ["AWS (SageMaker, Lambda)", "Docker", "Kubernetes", "GCP", "CI/CD"],
	},
	{
		title: "Databases",
		items: ["ChromaDB", "Weaviate", "PostgreSQL", "MongoDB"],
	},
	{
		title: "Data & Analytics",
		items: ["PySpark", "Kafka", "Pandas", "NumPy", "Matplotlib", "Plotly"],
	},
	{
		title: "Web Technologies",
		items: ["FastAPI", "RESTful APIs", "Flask", "HTML/CSS"],
	},
	{
		title: "Tools & Others",
		items: ["Git", "GitHub", "Linux", "VS Code", "Jira", "N8N"],
	},
];

const workExperience = [
	{
		title: "AI/ML Engineer",
		company: "CDN Solutions Group",
		duration: "July 2024 - Present",
		description:
			"Led development and deployment of scalable AI/ML solutions, specializing in natural language processing and automated decision systems. Developed RAG-based chatbots using vector databases, improving query processing efficiency by 40%. Engineered AI-powered crypto trading bots with LLM integration for natural language trading strategy implementation.",
		techStack: "Python, PyTorch, TensorFlow, LangChain, Vector Databases, AWS, Docker",
		link: "https://www.cdnsol.com/",
	},
];

const projects = [
	{
		title: "CDN Solutions Group Chat Agent",
		description:
			"ReAct AI chatbot for company services with lead qualification and automated sales team integration.",
		techStack: "Python, LangGraph, RAG, Intent Classification, NLP",
		location: "CDN Software Solutions",
		link: "https://cdnsol.com/",
	},
	{
		title: "Potiki Pet Insurance Chatbot",
		description:
			"ReAct AI chatbot with RAG + reranking using ChromaDB, improving accuracy by 30%.",
		techStack: "Python, LangGraph, ChromaDB, RAG, Reranking, NLP",
		location: "CDN Software Solutions",
		link: "https://potiki.com.au/",
	},
	{
		title: "Cognitiv.ai Crypto Trading Platform",
		description:
			"Multi-agent system for crypto trading with natural language strategy deployment across exchanges.",
		techStack: "Python, LangGraph, LLMs, Multi-Agent Systems, Trading APIs",
		location: "CDN Software Solutions",
		link: "https://app.mfo.is",
	},
	{
		title: "Autonomous Vehicle with Deep RL",
		description: "Autonomous vehicle using AWS DeepRacer, achieved top 10% in Student League.",
		techStack: "DeepRacer, ROS, Reinforcement Learning, Python",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy",
	},
	{
		title: "CyberSecurity Deep Learning System",
		description:
			"Deep learning intrusion detection system achieving 97% accuracy across multiple attack types.",
		techStack: "PyTorch, LSTM, GRU, RNN, Nfstream",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy",
	},
	{
		title: "Real-Time IoT Malware Detection",
		description:
			"Real-time IoT malware detection using Spark Streaming, processing 20K+ events per minute.",
		techStack: "PySpark, Kafka, Machine Learning, Real-time Analytics",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy/Detecting-Malware-with-Spark-ML",
	},
	{
		title: "Natural Language to Code Generation",
		description:
			"Small language models for code generation using transfer learning with BART, GPT-2, T5.",
		techStack: "PyTorch, Transformers, Hugging Face, BART, GPT-2, T5",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy",
	},
];

const education = [
	{
		institution: "Amrita Vishwa Vidyapeetham Bangalore",
		degree: "Bachelor of Technology in Computer Science and Artificial Intelligence",
		duration: "Aug 2020 - June 2024",
		description:
			"Specialized in AI/ML with focus on deep learning, natural language processing, and computer vision.",
	},
	// {
	// 	institution: "Sri Chaitanya Junior College",
	// 	degree: "Higher Secondary Education (MPC)",
	// 	duration: "Aug 2018 - July 2020",
	// 	description:
	// 		"Mathematics, Physics, Chemistry with strong foundation in analytical thinking.",
	// },
];

function Home() {
	const navigate = useNavigate();

	return (
		<>
			<div className="flex flex-col gap-2 p-2 sm:p-4 cursor-default">
				<div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 mb-6">
					{/* Profile Card Container */}
					<div className="flex justify-center flex-shrink-0 sm:mx-26">
						<ProfileCard
							name={name}
							title={title}
							handle={handle}
							status={status}
							contactText={contactText}
							avatarUrl={me}
							showUserInfo={true}
							enableTilt={true}
							onContactClick={() => navigate("/contact")}
						/>
					</div>

					{/* Name and subtitle Container */}
					<div className=" ">
						<div className="flex flex-col lg:flex-row gap-3 lg:gap-6 text-left flex-grow min-w-0 items-center lg:items-end">
							<div className="">
								<BlurText
									text={name}
									delay={150}
									animateBy="letters"
									direction="top"
									onAnimationComplete={() => console.log("Animation completed!")}
									className="text-[6rem] sm:text-[9rem] lg:text-[10rem] font-bold person-name sm:ml-[6rem] font-display"
								/>
							</div>
							<div className="sm:mb-12">
								<ShinyText
									text={`An ${title}`}
									disabled={false}
									speed={3}
									className="text-xl sm:text-2xl lg:text-3xl text-gray-600 font-medium"
								/>
							</div>
						</div>
						<div className="flex flex-col lg:flex-row gap-3 lg:gap-6 text-left flex-grow min-w-0 items-center lg:items-end">
							<ShinyText
								text="Resume"
								disabled={false}
								speed={3}
								asButton={true}
								className="text-blue-400 hover:text-blue-300 text-left mt-2 text-[6rem] sm:text-[9rem] lg:text-[10rem] font-bold sm:ml-[6rem] font-display"
								onClick={() =>
									window.open(
										`${import.meta.env.BASE_URL}Mani_Prakash_AI_ML_Engineer.pdf`,
										"_blank",
									)
								}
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
						{description}
					</ScrambledText>
				</div>

				<div className="flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center justify-between max-w-full lg:max-w-[50vw]">
					{/* Work Experience Container */}
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl m-4 font-display">
						Work Experience
					</div>
					<div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-left">
						{workExperience.map((experience, index) => (
							<StarBorder
								key={index}
								className="custom-class"
								color="cyan"
								speed="5s">
								<div className="p-4 text-left">
									<div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-2">
										<ShinyText
											text={`${experience.title} at ${experience.company}`}
											disabled={false}
											speed={3}
											className="text-sm sm:text-base lg:text-3xl font-bold"
										/>
										<p className="text-xs sm:text-sm font-bold mt-1 sm:mt-0">
											{experience.duration}
										</p>
									</div>
									<p className="text-lg sm:text-lg mb-2 leading-relaxed">
										{experience.description}
									</p>
									<br />
									<p className="text-lg inline sm:text-m font-medium">
										<span>Tech Stack: </span>
										<GradientText
											colors={[
												"#3E5151",
												"#DECBA4",
												"#3E5151",
												"#DECBA4",
												"#3E5151",
											]}
											animationSpeed={3}
											showBorder={false}
											className="inline font-medium">
											{experience.techStack}
										</GradientText>
									</p>
								</div>
							</StarBorder>
						))}
					</div>
				</div>

				<div className="mt-0 px-2 sm:px-0 lg:mx-6">
					{/* Skills Container */}
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl mb-3 font-display">
						Skills
					</div>
					<div className="flex flex-col gap-2 sm:gap-3 text-left">
						{skills.map((skill, index) => (
							<div key={index} className="skill-container">
								<div className="font-medium text-base sm:text-lg lg:text-2xl skill-titles font-display">
									{skill.title}
								</div>
								<div className="px-2 sm:px-4">
									<ShinyText
										text={skill.items.join(", ")}
										disabled={false}
										speed={3}
										className="text-sm sm:text-base lg:text-lg text-gray-600"
									/>
								</div>
							</div>
						))}
					</div>
				</div>

				<div className="mt-4 px-2 sm:px-0 lg:mx-6">
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl mb-3 font-display">
						Projects
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{projects.map((project, index) => (
							<ProjectCard key={index} project={project} />
						))}
					</div>
				</div>
				<div className="mt-4  px-2 sm:px-0 lg:mx-6">
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl mb-3 font-display">
						Education
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{education.map((edu, index) => (
							<StarBorder
								key={index}
								className="custom-class"
								color="cyan"
								speed="5s">
								<div className="p-4 text-left">
									<div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-2">
										<ShinyText
											text={`${edu.degree} at ${edu.institution}`}
											disabled={false}
											speed={3}
											className="text-sm sm:text-base lg:text-2xl font-bold"
										/>
										<p className="text-xs sm:text-sm font-bold mt-1 sm:mt-0">
											{edu.duration}
										</p>
									</div>
									<p className="text-xs sm:text-sm mb-2 leading-relaxed">
										{edu.description}
									</p>
								</div>
							</StarBorder>
						))}
					</div>
				</div>
				<div className="mt-4">
					{/* <ScrollVelocity
						texts={["This site is built with React-Bits"]}
						velocity={100}
						className="text-xs"
					/> */}
				</div>
			</div>
		</>
	);
}

export default Home;
