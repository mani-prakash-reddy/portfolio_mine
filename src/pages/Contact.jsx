import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import PixelCard from "../blocks/Components/PixelCard/PixelCard";
import StarBorder from "../blocks/Animations/StarBorder/StarBorder";
import GradientText from "../blocks/TextAnimations/GradientText/GradientText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import CountUp from "../blocks/TextAnimations/CountUp/CountUp";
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

		// Map Google Form entry IDs to our state keys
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
			// Create form data for Google Forms submission
			const formData_submit = new FormData();
			formData_submit.append("entry.299329995", formData.name);
			formData_submit.append("entry.1609625870", formData.email);
			formData_submit.append("entry.720045766", formData.subject);
			formData_submit.append("entry.241649490", formData.message);

			// Submit to Google Forms
			await fetch(
				"https://docs.google.com/forms/d/e/1FAIpQLSf_QqJtKXSQJQWIbgvbCekbWWEGXlsgUq-OrzyxP02r9DvbLg/formResponse",
				{
					method: "POST",
					body: formData_submit,
					mode: "no-cors", // Required for Google Forms
				}
			);

			// Show success message and reset form
			setSubmitStatus("Message sent successfully! I'll get back to you soon.");
			setFormData({ name: "", email: "", subject: "", message: "" });
		} catch (error) {
			console.error("Error submitting form:", error);
			setSubmitStatus("Message sent successfully! I'll get back to you soon."); // Still show success since no-cors mode doesn't return response
			setFormData({ name: "", email: "", subject: "", message: "" });
		} finally {
			setIsSubmitting(false);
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
			value: "linkedin.com/in/mani-prakash-reddy-184838222",
			link: "https://linkedin.com/in/mani-prakash-reddy-184838222",
		},
		{
			icon: "💼",
			label: "GitHub",
			value: "github.com/mani-prakash-reddy",
			link: "https://github.com/mani-prakash-reddy",
		},
	];

	// const socialLinks = [
	// 	{ name: "LinkedIn", url: "https://linkedin.com/in/maniprakashreddy", icon: "🔗" },
	// 	{ name: "GitHub", url: "https://github.com/mani-prakash-reddy", icon: "💻" },
	// 	{ name: "Twitter", url: "https://twitter.com/yourhandle", icon: "🐦" },
	// 	{ name: "Portfolio", url: "https://yourportfolio.com", icon: "🌐" },
	// ];

	return (
		<div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8 cursor-default min-h-screen">
			{/* Header Section */}
			<div className="text-center mb-8">
				<ShinyText
					text="Let's Work Together"
					className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6"
					speed={3}
				/>
				{/* <div className="max-w-2xl mx-auto">
					<ScrambledText
						className="text-lg sm:text-xl text-gray-400 leading-relaxed"
						radius={80}
						duration={1.5}
						speed={0.3}
						scrambleChars=".:">
						Ready to bring your next project to life? I'm always excited to collaborate
						on innovative AI/ML solutions. Let's discuss how we can create something
						amazing together.
					</ScrambledText>
				</div> */}
			</div>

			<div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto w-full">
				{/* Contact Form */}
				<div className="flex-1">
					{/* <PixelCard variant="blue" className="w-full h-full p-6 sm:p-8"> */}
					<div className="mb-6">
						<GradientText
							colors={["#3E5151", "#DECBA4", "#3E5151", "#DECBA4"]}
							animationSpeed={3}
							showBorder={false}
							className="text-2xl sm:text-3xl font-bold mb-2">
							Send Me a Message
						</GradientText>
						<p className="text-gray-400 text-sm sm:text-base">
							Fill out the form below and I'll get back to you as soon as possible.
						</p>
					</div>

					<form
						onSubmit={handleSubmit}
						className="space-y-6"
						action={
							"https://docs.google.com/forms/d/e/1FAIpQLSf_QqJtKXSQJQWIbgvbCekbWWEGXlsgUq-OrzyxP02r9DvbLg/formResponse"
						}>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div>
								<label
									htmlFor="entry.299329995"
									className="block text-sm font-medium text-gray-300 mb-2">
									Name *
								</label>
								<input
									type="text"
									id="name"
									name="entry.299329995"
									value={formData.name}
									onChange={handleInputChange}
									required
									className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm transition-all duration-200"
									placeholder="Your full name"
								/>
							</div>
							<div>
								<label
									htmlFor="entry.1609625870"
									className="block text-sm font-medium text-gray-300 mb-2">
									Email *
								</label>
								<input
									type="email"
									id="email"
									name="entry.1609625870"
									value={formData.email}
									onChange={handleInputChange}
									required
									pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
									title="Please enter a valid email address (e.g., user@example.com)"
									className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm transition-all duration-200 invalid:border-red-500 invalid:focus:ring-red-500"
									placeholder="your@email.com"
								/>
							</div>
						</div>

						<div>
							<label
								htmlFor="entry.720045766"
								className="block text-sm font-medium text-gray-300 mb-2">
								Subject *
							</label>
							<input
								type="text"
								id="subject"
								name="entry.720045766"
								value={formData.subject}
								onChange={handleInputChange}
								required
								className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm transition-all duration-200"
								placeholder="What's this about?"
							/>
						</div>

						<div>
							<label
								htmlFor="entry.241649490"
								className="block text-sm font-medium text-gray-300 mb-2">
								Message *
							</label>
							<textarea
								id="message"
								name="entry.241649490"
								value={formData.message}
								onChange={handleInputChange}
								required
								rows={6}
								className="w-full px-4 py-3 bg-black/40 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm transition-all duration-200 resize-none"
								placeholder="Tell me about Job/project, timeline, and any specific requirements..."
							/>
						</div>

						{submitStatus && (
							<div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
								<p className="text-green-400 text-sm">{submitStatus}</p>
							</div>
						)}

						<ShinyText
							text={isSubmitting ? "Sending..." : "Send Message"}
							asButton={true}
							disabled={isSubmitting}
							className="w-full py-3 px-6 text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
							onClick={handleSubmit}
							speed={3}
						/>
					</form>
					{/* </PixelCard> */}
				</div>

				{/* Contact Info & Social Links */}
				<div className="flex-1 max-w-md mx-auto lg:max-w-none">
					<div className="space-y-6">
						{/* Contact Information */}
						<StarBorder className="w-full" color="cyan" speed="5s">
							<div className="p-6">
								<GradientText
									colors={["#3E5151", "#DECBA4", "#3E5151", "#DECBA4"]}
									animationSpeed={3}
									showBorder={false}
									className="text-xl sm:text-2xl font-bold mb-4">
									Get In Touch
								</GradientText>
								<div className="space-y-4">
									{contactInfo.map((info, index) => (
										<a
											key={index}
											href={info.link}
											className="flex items-center gap-3 p-3 rounded-lg bg-black/20 hover:bg-black/40 transition-all duration-200 group"
											target={
												info.link.startsWith("http") ? "_blank" : undefined
											}
											rel={
												info.link.startsWith("http")
													? "noopener noreferrer"
													: undefined
											}>
											<span className="text-2xl">{info.icon}</span>
											<div>
												<p className="text-sm text-gray-400 text-start">
													{info.label}
												</p>
												<p className="text-white group-hover:text-blue-400 transition-colors duration-200">
													{info.value}
												</p>
											</div>
										</a>
									))}
								</div>
							</div>
						</StarBorder>

						{/* Social Links
						<PixelCard variant="green" className="w-full p-6">
							<GradientText
								colors={["#2D5016", "#A4DEC7", "#2D5016", "#A4DEC7"]}
								animationSpeed={3}
								showBorder={false}
								className="text-xl sm:text-2xl font-bold mb-4">
								Follow Me
							</GradientText>
							<div className="grid grid-cols-2 gap-3">
								{socialLinks.map((social, index) => (
									<a
										key={index}
										href={social.url}
										target="_blank"
										rel="noopener noreferrer"
										className="flex items-center gap-2 p-3 rounded-lg bg-black/20 hover:bg-black/40 transition-all duration-200 group">
										<span className="text-lg">{social.icon}</span>
										<span className="text-sm text-white group-hover:text-green-400 transition-colors duration-200">
											{social.name}
										</span>
									</a>
								))}
							</div>
						</PixelCard> */}

						{/* Availability Status */}
						<div className="p-6 bg-black/20 border border-gray-600 rounded-lg backdrop-blur-sm">
							<div className="flex items-center gap-3 mb-3">
								<div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
								<ShinyText
									text="Open to Work"
									className="text-lg font-semibold"
									speed={4}
								/>
							</div>
							<p className="text-gray-400 text-sm">
								Currently accepting new projects and collaborations. Average
								response time: 4 hours.
							</p>
						</div>

						{/* Quick Stats */}
						<div className="grid grid-cols-2 gap-3">
							<div className="p-4 bg-black/20 border border-gray-600 rounded-lg backdrop-blur-sm text-center">
								{/* <div className="text-2xl font-bold text-blue-400 mb-1">4h</div> */}
								<GradientText
									colors={["#2D5016", "#A4DEC7", "#2D5016", "#A4DEC7"]}
									animationSpeed={3}
									showBorder={false}
									className="text-2xl font-bold mb-1">
									<CountUp
										from={0}
										to={4}
										separator=","
										direction="up"
										duration={3}
										className="count-up-text"
									/>
									h Response Time
								</GradientText>
							</div>
							<div className="p-4 bg-black/20 border border-gray-600 rounded-lg backdrop-blur-sm text-center">
								{/* <div className="text-2xl font-bold text-green-400 mb-1">50+</div> */}
								<GradientText
									colors={["#2D5016", "#A4DEC7", "#2D5016", "#A4DEC7"]}
									animationSpeed={3}
									showBorder={false}
									className="text-xl font-bold">
									<CountUp
										from={0}
										to={6}
										separator=","
										direction="up"
										duration={3}
										className="count-up-text"
									/>
									+ Projects Done
								</GradientText>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Bottom Section */}
			{/* <div className="text-center mt-12 mb-8">
				<ScrambledText
					className="text-sm text-gray-500"
					radius={60}
					duration={1}
					speed={0.2}
					scrambleChars=".:">
					Prefer a different way to connect? Feel free to reach out through any of the
					channels above.
				</ScrambledText>
			</div> */}
		</div>
	);
}

export default Contact;
