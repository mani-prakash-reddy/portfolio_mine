export const personalInfo = {
	name: "MANI",
	title: "AI/ML Engineer",
	handle: "mani-prakash-reddy",
	status: "Open to work",
	contactText: "Hire Me",
	description: `Built five production agentic systems across healthcare, fintech, and insurance with 2+ years' experience. As the sole AI engineer, I delivered MCP voice agents, multi-agent supply-chain and trading systems, and RAG-based chatbots. I have three publications (2024) and specialize in LangGraph, RAG pipelines, MCP tool integration, agent orchestration, and prompt engineering.`,
};

export const skillsList = [
	{
		title: "AI/ML Technologies",
		items: [
			"PyTorch", "TensorFlow", "LangChain", "LangGraph", "Hugging Face",
			"Transformers", "LLM", "ONNX", "NLTK", "Keras", "JAX", "YOLO"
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

export const infiniteSkills = [
	{
		image: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg",
		link: "https://pytorch.org/",
		title: "AI/ML Technologies",
		description: "PyTorch, TensorFlow, LangChain, Hugging Face, Transformers, LLM, ONNX, NLTK, Keras, JAX, YOLO",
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
		description: "Problem Solving, Cross-functional Team Collaboration, Communication, Analytical Thinking, Time Management",
	},
];

export const workExperience = [
	{
		title: "AI/ML Engineer",
		company: "CDN Solutions Group",
		duration: "July 2024 - Present",
		description:
			"Led end-to-end development and deployment of scalable AI/ML systems focused on NLP and automated decisioning. Built RAG-based chatbots with vector databases, improving query processing efficiency by 40%, and engineered LLM-integrated multi-agent systems for real-time decisioning and autonomous orchestration.",
		techStack: "Python, PyTorch, TensorFlow, LangChain, PostgreSQL[PGvector], AWS, Docker",
		link: "https://www.cdnsol.com/",
	},
];

export const projects = [
	{
		id: "health-ai",
		title: "Health AI | Voice-enabled patient management agent",
		description:
			"Built a production voice AI agent (MCP + Gemini Flash Live) that fully replaced manual appointment booking in clinics, achieving sub-1s response times and zero missed-appointment calls.",
		techStack: "MCP, Gemini Flash Live, LangGraph, FastAPI, PostgreSQL[PGvector], Vertex AI, Python, Docker, exotel API",
		location: "CDN Software Solutions",
		link: "https://mani.is-a.dev",
		writeup: `
# Health AI | Voice-enabled patient management agent

Built a production voice AI agent that **fully replaced manual appointment booking** in clinics. 

### Key Features
- **Sub-1s Response Time:** Uses Gemini Flash Live for lightning-fast voice processing.
- **Zero Missed Calls:** Scales infinitely to handle concurrent patient calls.
- **Tool Integration:** Connects directly to the clinic's database using MCP (Model Context Protocol).

### Technical Implementation
The system leverages a multi-agent orchestration layer built with **LangGraph** and exposed via **FastAPI**. It securely queries patient records using PostgreSQL with PGvector for semantic matching.

> "This project completely revolutionized how the clinic handles front-desk operations, saving hundreds of hours per month."

### Technical Architecture
\`\`\`mermaid
graph TD
    A[Patient Call] --> B(Exotel Telephony)
    B --> C[FastAPI Gateway]
    C --> D[LangGraph Agent]
    D <--> E[(PostgreSQL + PGVector)]
    D --> F[Gemini Flash Live]
\`\`\`

`
	},
	{
		id: "commandnet-ai",
		title: "CommandNet AI | Supply-chain intelligence platform",
		description:
			"Designed a multi-agent system for real-time supply-chain Q&A and what-if scenario simulation, delivering instant analysis on new orders and enabling teams to proactively prevent financial losses before delays occurred.",
		techStack: "Multi-Agent Systems, LangGraph, FastAPI, OpenAI API, PostgreSQL[PGvector], RAG, Azure AI Services, Docker, Docker, Python",
		location: "CDN Software Solutions",
		link: "https://mani.is-a.dev",
	},
	{
		id: "cognitiv-ai",
		title: "Cognitiv.ai Crypto Trading Platform",
		description:
			"Multi-agent system for crypto trading with natural language strategy deployment across exchanges.",
		techStack: "Python, LangGraph, OpenAI API, PostgreSQL[PGvector], RAG, Multi-Agent Systems, Docker, FastAPI, CCXT, MQTT, Hummingbot",
		location: "CDN Software Solutions",
		link: "https://app.mfo.is",
	},
	{
		id: "cdn-chat-agent",
		title: "CDN Solutions Group Chat Agent",
		description:
			"ReAct AI chatbot for company services with lead qualification and automated sales team integration.",
		techStack: "Python, FastAPI, LangGraph, RAG, OpenAI API, RAG, Docker, PostgreSQL",
		location: "CDN Software Solutions",
		link: "https://cdnsol.com/",
	},
	{
		id: "potiki-pet",
		title: "Potiki Pet Insurance Chatbot",
		description:
			"ReAct AI chatbot with RAG + reranking using ChromaDB, improving accuracy by 30%.",
		techStack: "Python, LangGraph, ChromaDB, RAG, Reranking, NLP",
		location: "CDN Software Solutions",
		link: "https://potiki.com.au/",
	},
	{
		id: "autonomous-vehicle",
		title: "Autonomous Vehicle with Deep RL",
		description: "Autonomous vehicle using AWS DeepRacer, achieved top 10% in Student League.",
		techStack: "DeepRacer, ROS, Reinforcement Learning, Python",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy",
	},
	{
		id: "cybersecurity-dl",
		title: "CyberSecurity Deep Learning System",
		description:
			"Deep learning intrusion detection system achieving 97% accuracy across multiple attack types.",
		techStack: "PyTorch, LSTM, GRU, RNN, Nfstream",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy",
	},
	{
		id: "iot-malware",
		title: "Real-Time IoT Malware Detection",
		description:
			"Real-time IoT malware detection using Spark Streaming, processing 20K+ events per minute.",
		techStack: "PySpark, Kafka, Machine Learning, Real-time Analytics",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy/Detecting-Malware-with-Spark-ML",
	},
	{
		id: "nl-code-gen",
		title: "Natural Language to Code Generation",
		description:
			"Small language models for code generation using transfer learning with BART, GPT-2, T5.",
		techStack: "PyTorch, Transformers, Hugging Face, BART, GPT-2, T5",
		location: "Academic Research",
		link: "https://github.com/mani-prakash-reddy",
	},
];

export const education = [
	{
		institution: "Amrita Vishwa Vidyapeetham Bangalore",
		degree: "Bachelor of Technology in Computer Science and Artificial Intelligence",
		duration: "Aug 2020 - June 2024",
		description:
			"Specialized in AI/ML with focus on deep learning, natural language processing, and computer vision.",
	},
];
