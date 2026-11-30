import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import StarBorder from "../blocks/Animations/StarBorder/StarBorder";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import CountUp from "../blocks/TextAnimations/CountUp/CountUp";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import { useState } from "react";
import { useFetch } from "../hooks/useFetch";
import { useReducedMotion } from "../lib/motion";
import NewTab from "../components/NewTab";
import { useSeo } from "../seo/useSeo";
import { contactMeta } from "../seo/meta";

function Contact() {
	const reduced = useReducedMotion();
	useSeo(contactMeta());
	const { data: personal } = useFetch(`${import.meta.env.BASE_URL}data/personal.json`);
	const email = personal?.email ?? "maniprakashreddyg@gmail.com";
	const phone = personal?.phone ?? "+91 9966990628";
	const linkedin = personal?.linkedin ?? "https://linkedin.com/in/maniprakashreddy";
	const github = personal?.github ?? "https://github.com/mani-prakash-reddy";
	const projectsDelivered = personal?.stats?.find((s) => s.label.startsWith("Agentic"))?.value ?? 8;
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		subject: "",
		message: "",
	});

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitStatus, setSubmitStatus] = useState("");
	const [submitFailed, setSubmitFailed] = useState(false);

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		const fieldMap = {
			"entry.299329995": "name",
			"entry.1609625870": "email",
			"entry.720045766": "subject",
			"entry.241649490": "message",
		};
		const fieldKey = fieldMap[name] || name;
		setFormData((prev) => ({
			...prev,
			[fieldKey]: value,
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsSubmitting(true);
		setSubmitFailed(false);

		try {
			const formData_submit = new FormData();
			formData_submit.append("entry.299329995", formData.name);
			formData_submit.append("entry.1609625870", formData.email);
			formData_submit.append("entry.720045766", formData.subject);
			formData_submit.append("entry.241649490", formData.message);

			// no-cors => opaque response, so only network-level failures throw
			await fetch(
				"https://docs.google.com/forms/d/e/1FAIpQLSf_QqJtKXSQJQWIbgvbCekbWWEGXlsgUq-OrzyxP02r9DvbLg/formResponse",
				{
					method: "POST",
					body: formData_submit,
					mode: "no-cors",
				},
			);

			setSubmitStatus("Message sent! I'll get back to you soon.");
			setFormData({ name: "", email: "", subject: "", message: "" });
		} catch (error) {
			console.error("Error submitting form:", error);
			setSubmitFailed(true);
			setSubmitStatus(`Couldn't send your message. Please email me directly at ${email}.`);
		} finally {
			setIsSubmitting(false);
			setTimeout(() => setSubmitStatus(""), 8000);
		}
	};

	const MailIcon = (
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
			<rect x="3" y="5" width="18" height="14" rx="2" />
			<path d="m3 7 9 6 9-6" />
		</svg>
	);
	const PhoneIcon = (
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
			<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
		</svg>
	);

	const contactInfo = [
		{ icon: MailIcon, label: "Email", value: email, link: `mailto:${email}` },
		{ icon: PhoneIcon, label: "Phone", value: phone, link: `tel:${phone.replace(/\s/g, "")}` },
	];

	return (
		<div className="flex flex-col gap-8 lg:gap-12 w-full animate-in pb-12">
			{/* Header Section */}
			<div className="flex flex-col items-center text-center gap-4">
				<h1 className="contents">
				<BlurText
					as="span"
					text="Let's Connect"
					delay={100}
					animateBy="words"
					direction="top"
					className="text-[4rem] sm:text-[5rem] lg:text-[6rem] font-bold leading-none font-display tracking-tight"
				/>
				</h1>
				<div className="max-w-2xl mx-auto">
					<ShinyText
						text="Ready to bring your next project to life? I'm always excited to collaborate on innovative AI/ML solutions."
						disabled={false}
						speed={3}
						className="text-lg sm:text-xl text-gray-400 font-medium tracking-wide"
					/>
				</div>
			</div>

			<div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto w-full">
				{/* Contact Form */}
				<div className="flex-1 w-full order-2 lg:order-1">
					<div className="p-1 rounded-2xl bg-gradient-to-b from-gray-800 to-transparent">
						<div className="bg-[#0a0a0f]/90 p-6 sm:p-8 rounded-xl h-full flex flex-col justify-center">
							<div className="mb-8">
								<GradientText
									colors={["#06b6d4", "#3b82f6", "#06b6d4"]}
									animationSpeed={4}
									showBorder={false}
									className="text-2xl sm:text-3xl font-bold mb-2">
									Send Me a Message
								</GradientText>
								<p className="text-gray-400 text-sm sm:text-base mt-2">
									Fill out the form below and I'll get back to you within 6 hours.
								</p>
							</div>

							<form onSubmit={handleSubmit} className="space-y-6" aria-describedby="form-help">
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
									<div className="space-y-2">
										<label
											htmlFor="name"
											className="block text-sm font-medium text-gray-300 ml-1">
											Name <span className="text-cyan-400" aria-hidden="true">*</span><span className="sr-only"> (required)</span>
										</label>
										<input
											type="text"
											id="name"
											autoComplete="name"
											aria-required="true"
											name="entry.299329995"
											value={formData.name}
											onChange={handleInputChange}
											required
											className="w-full px-4 py-3 bg-black/50 border border-gray-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-400 backdrop-blur-md transition-all duration-300 hover:border-gray-600"
											placeholder="John Doe"
										/>
									</div>
									<div className="space-y-2">
										<label
											htmlFor="email"
											className="block text-sm font-medium text-gray-300 ml-1">
											Email <span className="text-cyan-400" aria-hidden="true">*</span><span className="sr-only"> (required)</span>
										</label>
										<input
											type="email"
											id="email"
											autoComplete="email"
											aria-required="true"
											name="entry.1609625870"
											value={formData.email}
											onChange={handleInputChange}
											required
											pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
											title="Please enter a valid email address"
											className="w-full px-4 py-3 bg-black/50 border border-gray-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-400 backdrop-blur-md transition-all duration-300 hover:border-gray-600 user-invalid:border-red-500/60"
											placeholder="john@example.com"
										/>
									</div>
								</div>

								<div className="space-y-2">
									<label
										htmlFor="subject"
										className="block text-sm font-medium text-gray-300 ml-1">
										Subject <span className="text-cyan-400" aria-hidden="true">*</span><span className="sr-only"> (required)</span>
									</label>
									<input
										type="text"
										id="subject"
										aria-required="true"
										name="entry.720045766"
										value={formData.subject}
										onChange={handleInputChange}
										required
										className="w-full px-4 py-3 bg-black/50 border border-gray-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-400 backdrop-blur-md transition-all duration-300 hover:border-gray-600"
										placeholder="What's this about?"
									/>
								</div>

								<div className="space-y-2">
									<label
										htmlFor="message"
										className="block text-sm font-medium text-gray-300 ml-1">
										Message <span className="text-cyan-400" aria-hidden="true">*</span><span className="sr-only"> (required)</span>
									</label>
									<textarea
										id="message"
										aria-required="true"
										name="entry.241649490"
										value={formData.message}
										onChange={handleInputChange}
										required
										rows={5}
										className="w-full px-4 py-3 bg-black/50 border border-gray-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-400 backdrop-blur-md transition-all duration-300 hover:border-gray-600 resize-none"
										placeholder="Tell me about your project, timeline, and requirements..."
									/>
								</div>

								{submitStatus && (
									<div
										role={submitFailed ? "alert" : "status"}
										className={`p-4 border rounded-xl flex items-center gap-3 ${
											submitFailed ? "bg-red-900/20 border-red-500/30" : "bg-cyan-900/20 border-cyan-500/30"
										}`}>
										<div className={`w-2 h-2 rounded-full animate-pulse ${submitFailed ? "bg-red-400" : "bg-cyan-400"}`}></div>
										<p className={`${submitFailed ? "text-red-300" : "text-cyan-400"} text-sm font-medium`}>
											{submitStatus}
										</p>
									</div>
								)}

								<button
									type="submit"
									disabled={isSubmitting}
									aria-busy={isSubmitting}
									className="w-full group relative px-8 py-4 bg-transparent overflow-hidden rounded-xl border border-cyan-500/50 hover:border-cyan-400 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-2">
									<div className="absolute inset-0 w-0 bg-cyan-500/10 transition-all duration-300 ease-out group-hover:w-full"></div>
									<ShinyText
										text={isSubmitting ? "Sending Message..." : "Send Message"}
										disabled={isSubmitting}
										speed={3}
										className="relative z-10 text-lg font-bold tracking-wider"
									/>
								</button>
							</form>
						</div>
					</div>
				</div>

				{/* Contact Info & Stats Grid */}
				<div className="flex-1 w-full order-1 lg:order-2 flex flex-col gap-6">
					{/* Status Card */}
					<div className="p-6 sm:p-8 bg-gradient-to-br from-gray-900/80 to-black/40 border border-gray-800 rounded-2xl backdrop-blur-md flex items-center justify-between shadow-2xl shadow-cyan-900/5">
						<div>
							<div className="flex items-center gap-3 mb-2">
								<span className="relative flex h-3 w-3">
									<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
									<span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
								</span>
								<h3 className="text-xl font-bold text-white tracking-wide">
									Available
								</h3>
							</div>
							<p className="text-gray-400 text-sm sm:text-base">
								Accepting new roles & projects
							</p>
						</div>
						<div className="hidden sm:block">
							<div className="p-4 bg-cyan-500/10 rounded-full border border-cyan-500/20">
								<span className="text-2xl" aria-hidden="true">🚀</span>
							</div>
						</div>
					</div>

					{/* Contact Grid */}
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						{contactInfo.map((info) => (
							<a
								key={info.label}
								href={info.link}
								target={info.link.startsWith("http") ? "_blank" : undefined}
								rel={
									info.link.startsWith("http") ? "noopener noreferrer" : undefined
								}
								className="flex flex-col gap-4 p-5 surface-card sm:p-6 w-full h-full hover:bg-white/5 group">
								<div className="flex items-center gap-3">
									<div className="p-3 bg-black/60 rounded-lg text-cyan-400 group-hover:scale-110 transition-transform duration-300">
										{info.icon}
									</div>
									<h4 className="text-sm uppercase tracking-wider font-semibold">
										{info.label}
									</h4>
								</div>
								<p className="text-gray-200 font-medium text-sm sm:text-base break-all group-hover:text-cyan-400 transition-colors">
									{info.value}
								</p>
							</a>
						))}
					</div>

					{/* Social Cards */}
					<div className="grid grid-cols-1 gap-4">
						<a
							href={linkedin}
							target="_blank"
							rel="noopener noreferrer"
							className="w-full flex items-center gap-4 bg-[#0A66C2]/10 hover:bg-[#0A66C2]/20 border border-[#0A66C2]/30 rounded-2xl p-6 transition-all duration-300 group">
							<div className="p-4 bg-[#0A66C2] rounded-xl text-white group-hover:scale-110 transition-transform duration-300">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="24"
									height="24"
									viewBox="0 0 24 24"
									fill="currentColor">
									<path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
								</svg>
							</div>
							<div className="flex flex-col">
								<h4 className="text-white font-bold text-lg group-hover:text-blue-400 transition-colors">
									Mani Prakash Reddy
								</h4>
								<p className="text-gray-400 text-sm">Connect on LinkedIn<NewTab /></p>
							</div>
						</a>

						<a
							href={github}
							target="_blank"
							rel="noopener noreferrer"
							className="w-full flex items-center gap-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-6 transition-all duration-300 group">
							<div className="p-4 bg-black/60 group-hover:bg-black/80 rounded-xl text-white group-hover:scale-110 transition-all duration-300">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="24"
									height="24"
									viewBox="0 0 24 24"
									fill="currentColor">
									<path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
								</svg>
							</div>
							<div className="flex flex-col">
								<h4 className="text-white font-bold text-lg group-hover:text-gray-300 transition-colors">
									mani-prakash-reddy
								</h4>
								<p className="text-gray-400 text-sm">Follow on GitHub<NewTab /></p>
							</div>
						</a>
					</div>

					{/* Stats Grid */}
					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col items-center justify-center p-6 surface-card">
							<div className="flex items-center text-3xl sm:text-4xl font-bold text-cyan-400 mb-2 font-display">
								{reduced ? 6 : <CountUp from={0} to={6} duration={3} className="count-up-text" />}
								<span>h</span>
							</div>
							<span className="text-xs sm:text-sm text-gray-400 uppercase tracking-widest font-semibold text-center">
								Response Time
							</span>
						</div>

						<div className="flex flex-col items-center justify-center p-6 surface-card">
							<div className="flex items-center text-3xl sm:text-4xl font-bold text-cyan-400 mb-2 font-display">
								{reduced ? projectsDelivered : <CountUp from={0} to={projectsDelivered} duration={3} className="count-up-text" />}
								<span className="ml-1">+</span>
							</div>
							<span className="text-xs sm:text-sm text-gray-400 uppercase tracking-widest font-semibold text-center">
								Agentic Systems Shipped
							</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default Contact;
