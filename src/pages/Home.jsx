import ProfileCard from "../blocks/Components/ProfileCard/ProfileCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import ProjectCard from "../components/ProjectCard.jsx";
import StarBorder from "../blocks/Animations/StarBorder/StarBorder";
import ScrollVelocity from "../blocks/TextAnimations/ScrollVelocity/ScrollVelocity";
import avatar from "../assets/avatar.jpg";

const name = "MANI";
const title = "AI/ML Engineer";
const handle = "mani-prakash";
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
		items: ["AWS", "Docker", "Kubernetes", "CI/CD"],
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
		items: ["FastAPI", "REST APIs", "Flask", "HTML/CSS"],
	},
];

const workExperience = [
	{
		title: "AI/ML Engineer",
		company: "CDN Software Solutions",
		duration: "JULY/2024 - Present",
		description:
			"Developed and deployed NLP models and AI agents, improving model performance and automating business processes. Involved in all phases of the development cycle from proof of concept to production scaling.",
		techStack: "Python, PyTorch, TensorFlow, AWS, Docker",
		link: "https://cdnsol.com",
	},
];

const projects = [
	{
		title: "Machine Learning Pipeline",
		description: "Developed end-to-end ML pipeline with automated model deployment",
		techStack: "Python, AWS, Docker ",
		link: "https://example.com/ml-pipeline",
	},
	{
		title: "AI-Powered Chatbot",
		description:
			"Created a chatbot using NLP techniques and integrated it with messaging platforms",
		techStack: "Python, Rasa, Docker",
		link: "https://example.com/chatbot",
	},
	{
		title: "Image Classification App",
		description: "Built an image classification app using deep learning models",
		techStack: "Python, TensorFlow, Flask",
		link: "https://example.com/image-classification",
	},
	{
		title: "Data Visualization Dashboard",
		description: "Developed an interactive dashboard for visualizing data insights",
		techStack: "Python, Plotly, Dash",
		link: "https://example.com/data-visualization",
	},
];

const education = [
	{
		institution: "XYZ University",
		degree: "Bachelor of Technology in Computer Science",
		duration: "2019 - 2023",
		description: "Graduated with a focus on AI and Machine Learning.",
	},
];

function Home() {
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
							avatarUrl={avatar}
							showUserInfo={true}
							enableTilt={true}
							onContactClick={() => console.log("Contact clicked")}
						/>
					</div>

					{/* Name and subtitle Container */}
					<div className="flex flex-col lg:flex-row gap-3 lg:gap-6 text-left flex-grow min-w-0 items-center lg:items-end">
						<div className="">
							<BlurText
								text={name}
								delay={150}
								animateBy="letters"
								direction="top"
								onAnimationComplete={() => console.log("Animation completed!")}
								className="text-[6rem] sm:text-[9rem] lg:text-[10rem] font-bold person-name sm:ml-[6rem]"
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
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl m-4">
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
											className="text-sm sm:text-base lg:text-2xl font-bold"
										/>
										<p className="text-xs sm:text-sm font-bold mt-1 sm:mt-0">
											{experience.duration}
										</p>
									</div>
									<p className="text-xs sm:text-sm mb-2 leading-relaxed">
										{experience.description}
									</p>
									<p className="text-xs inline sm:text-sm font-medium">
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
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl mb-3 ">
						Skills
					</div>
					<div className="flex flex-col gap-2 sm:gap-3 text-left">
						{skills.map((skill, index) => (
							<div key={index} className="skill-container">
								<div className="font-medium text-base sm:text-lg lg:text-2xl skill-titles">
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
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl mb-3 ">
						Projects
					</div>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{projects.map((project, index) => (
							<ProjectCard key={index} project={project} />
						))}
					</div>
				</div>
				<div className="mt-4  px-2 sm:px-0 lg:mx-6">
					<div className="text-left font-semibold text-xl sm:text-2xl lg:text-4xl mb-3 ">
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
