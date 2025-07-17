import InfiniteMenu from "../blocks/Components/InfiniteMenu/InfiniteMenu";

const skills = [
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg",
		link: "https://pytorch.org/",
		title: "AI/ML Technologies",
		description:
			"PyTorch, TensorFlow, LangChain, Hugging Face, Transformers, LLM, ONNX, NLTK, Keras, JAX, YOLO",
	},
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
		link: "https://python.org/",
		title: "Programming Languages",
		description: "Python, SQL, JavaScript, Shell Scripting",
	},
	{
		image: "https://raw.githubusercontent.com/devicons/devicon/refs/tags/v2.16.0/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
		link: "https://aws.amazon.com/",
		title: "Cloud & DevOps",
		description: "AWS (SageMaker, Lambda), Docker, Kubernetes, GCP",
	},
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
		link: "https://postgresql.org/",
		title: "Databases",
		description: "Vector Databases (ChromaDB, Weaviate), PostgreSQL, MongoDB",
	},
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg",
		link: "https://pandas.pydata.org/",
		title: "Data & Analytics",
		description: "PySpark, Kafka, Pandas, NumPy, Matplotlib, Plotly",
	},
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg",
		link: "https://fastapi.tiangolo.com/",
		title: "Web Technologies",
		description: "FastAPI, RESTful APIs, Flask, HTML/CSS",
	},
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
		link: "https://git-scm.com/",
		title: "Tools & Development",
		description: "Git, GitHub, Linux, VS Code, Jira, N8N",
	},
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg",
		link: "https://linkedin.com/in/mani-prakash-reddy-184838222",
		title: "Soft Skills",
		description:
			"Problem Solving, Cross-functional Team Collaboration, Communication, Analytical Thinking, Time Management",
	},
];

function Skills() {
	return (
		<div
			className="w-full h-[400px] sm:h-[500px] md:h-[550px] lg:h-[600px] bg-transparent m-0 p-0 box-border"
			style={{ margin: 0, padding: 0, width: "100%" }}>
			<InfiniteMenu items={skills} />
		</div>
	);
}

export default Skills;
