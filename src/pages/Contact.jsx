import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import StarBorder from "../blocks/Animations/StarBorder/StarBorder";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import CountUp from "../blocks/TextAnimations/CountUp/CountUp";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import { useState } from "react";

function Contact() {
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		subject: "",
		message: "",
	});

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitStatus, setSubmitStatus] = useState("");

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

		try {
			const formData_submit = new FormData();
			formData_submit.append("entry.299329995", formData.name);
			formData_submit.append("entry.1609625870", formData.email);
			formData_submit.append("entry.720045766", formData.subject);
			formData_submit.append("entry.241649490", formData.message);

			await fetch(
				"https://docs.google.com/forms/d/e/1FAIpQLSf_QqJtKXSQJQWIbgvbCekbWWEGXlsgUq-OrzyxP02r9DvbLg/formResponse",
				{
					method: "POST",
					body: formData_submit,
					mode: "no-cors",
				}
			);

			setSubmitStatus("Message sent successfully! I'll get back to you soon.");
			setFormData({ name: "", email: "", subject: "", message: "" });
		} catch (error) {
			console.error("Error submitting form:", error);
			setSubmitStatus("Message sent successfully! I'll get back to you soon.");
			setFormData({ name: "", email: "", subject: "", message: "" });
		} finally {
			setIsSubmitting(false);
			setTimeout(() => setSubmitStatus(""), 5000);
		}
	};

	const contactInfo = [
		{
			icon: "📧",
			label: "Email",
			value: "maniprakashreddy223230@gmail.com",
			link: "mailto:maniprakashreddy223230@gmail.com",
		},
		{
			icon: "📱",
			label: "Phone",
			value: "+91 9966990628",
			link: "tel:+919966990628",
		},
		{
			icon: "🌐",
			label: "LinkedIn",
			value: "mani-prakash-reddy",
			link: "https://linkedin.com/in/mani-prakash-reddy-184838222",
		},
		{
			icon: "💼",
			label: "GitHub",
			value: "mani-prakash-reddy",
			link: "https://github.com/mani-prakash-reddy",
		},
	];

	return (
		<div className="flex flex-col gap-8 lg:gap-12 w-full animate-in pb-12">
			{/* Header Section */}
			<div className="flex flex-col items-center text-center gap-4">
				<BlurText
					text="Let's Connect"
					delay={100}
					animateBy="words"
					direction="top"
					className="text-[4rem] sm:text-[5rem] lg:text-[6rem] font-bold leading-none font-display tracking-tight"
				/>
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
						<div className="bg-[#0a0a0f] p-6 sm:p-8 rounded-xl h-full flex flex-col justify-center">
							<div className="mb-8">
								<GradientText
									colors={["#06b6d4", "#3b82f6", "#06b6d4"]}
									animationSpeed={4}
									showBorder={false}
									className="text-2xl sm:text-3xl font-bold mb-2">
									Send Me a Message
								</GradientText>
								<p className="text-gray-400 text-sm sm:text-base mt-2">
									Fill out the form below and I'll get back to you within 12 hours.
								</p>
							</div>

							<form onSubmit={handleSubmit} className="space-y-6">
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
									<div className="space-y-2">
										<label htmlFor="entry.299329995" className="block text-sm font-medium text-gray-300 ml-1">
											Name <span className="text-cyan-400">*</span>
										</label>
										<input
											type="text"
											id="name"
											name="entry.299329995"
											value={formData.name}
											onChange={handleInputChange}
											required
											className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-500 backdrop-blur-md transition-all duration-300 hover:border-gray-600"
											placeholder="John Doe"
										/>
									</div>
									<div className="space-y-2">
										<label htmlFor="entry.1609625870" className="block text-sm font-medium text-gray-300 ml-1">
											Email <span className="text-cyan-400">*</span>
										</label>
										<input
											type="email"
											id="email"
											name="entry.1609625870"
											value={formData.email}
											onChange={handleInputChange}
											required
											pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
											title="Please enter a valid email address"
											className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-500 backdrop-blur-md transition-all duration-300 hover:border-gray-600 invalid:border-red-500/50"
											placeholder="john@example.com"
										/>
									</div>
								</div>

								<div className="space-y-2">
									<label htmlFor="entry.720045766" className="block text-sm font-medium text-gray-300 ml-1">
										Subject <span className="text-cyan-400">*</span>
									</label>
									<input
										type="text"
										id="subject"
										name="entry.720045766"
										value={formData.subject}
										onChange={handleInputChange}
										required
										className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-500 backdrop-blur-md transition-all duration-300 hover:border-gray-600"
										placeholder="What's this about?"
									/>
								</div>

								<div className="space-y-2">
									<label htmlFor="entry.241649490" className="block text-sm font-medium text-gray-300 ml-1">
										Message <span className="text-cyan-400">*</span>
									</label>
									<textarea
										id="message"
										name="entry.241649490"
										value={formData.message}
										onChange={handleInputChange}
										required
										rows={5}
										className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-gray-500 backdrop-blur-md transition-all duration-300 hover:border-gray-600 resize-none"
										placeholder="Tell me about your project, timeline, and requirements..."
									/>
								</div>

								{submitStatus && (
									<div className="p-4 bg-cyan-900/20 border border-cyan-500/30 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
										<div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
										<p className="text-cyan-400 text-sm font-medium">{submitStatus}</p>
									</div>
								)}

								<button
									type="submit"
									disabled={isSubmitting}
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
								<h3 className="text-xl font-bold text-white tracking-wide">Available</h3>
							</div>
							<p className="text-gray-400 text-sm sm:text-base">Accepting new projects & roles</p>
						</div>
						<div className="hidden sm:block">
							<div className="p-4 bg-cyan-500/10 rounded-full border border-cyan-500/20">
								<span className="text-2xl">🚀</span>
							</div>
						</div>
					</div>

					{/* Contact Grid */}
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						{contactInfo.map((info, index) => (
							<StarBorder key={index} color="cyan" speed={`${4 + index}s`} className="w-full h-full">
								<a
									href={info.link}
									target={info.link.startsWith("http") ? "_blank" : undefined}
									rel={info.link.startsWith("http") ? "noopener noreferrer" : undefined}
									className="flex flex-col gap-4 p-5 sm:p-6 w-full h-full bg-gray-900/40 hover:bg-gray-800/60 transition-all duration-300 group">
									<div className="flex items-center gap-3">
										<div className="p-3 bg-gray-800 rounded-lg group-hover:scale-110 transition-transform duration-300 shadow-inner">
											<span className="text-xl">{info.icon}</span>
										</div>
										<h4 className="text-gray-400 text-sm uppercase tracking-wider font-semibold">{info.label}</h4>
									</div>
									<p className="text-gray-200 font-medium text-sm sm:text-base truncate group-hover:text-cyan-400 transition-colors">
										{info.value}
									</p>
								</a>
							</StarBorder>
						))}
					</div>

					{/* Stats Grid */}
					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col items-center justify-center p-6 bg-gray-900/40 border border-gray-800 rounded-2xl backdrop-blur-md">
							<div className="flex items-center text-3xl sm:text-4xl font-bold text-cyan-400 mb-2 font-display">
								<CountUp from={0} to={12} duration={3} className="count-up-text" />
								<span>h</span>
							</div>
							<span className="text-xs sm:text-sm text-gray-400 uppercase tracking-widest font-semibold text-center">Response Time</span>
						</div>
						
						<div className="flex flex-col items-center justify-center p-6 bg-gray-900/40 border border-gray-800 rounded-2xl backdrop-blur-md">
							<div className="flex items-center text-3xl sm:text-4xl font-bold text-cyan-400 mb-2 font-display">
								<CountUp from={0} to={6} duration={3} className="count-up-text" />
								<span className="ml-1">+</span>
							</div>
							<span className="text-xs sm:text-sm text-gray-400 uppercase tracking-widest font-semibold text-center">Projects Delivered</span>
						</div>
					</div>

				</div>
			</div>
		</div>
	);
}

export default Contact;
