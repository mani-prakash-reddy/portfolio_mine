import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { FadeIn, SlideIn, Particles } from "../components/AnimationComponents";
import ProfileCard from "../blocks/Components/ProfileCard/ProfileCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";
import avatar from '../assets/avatar.jpg';

function Home() {
	return (
		<>
			<div className="grid grid-cols-3 grid-rows-4 gap-4 p-4">
				<div className="flex items-center justify-center"> {/* Profile Card Container */}
					<ProfileCard
						name="MAHESH"
						title="AI/ML Engineer"
						// handle="mani-prakash"
						status="Open to work"
						contactText="Contact Me"
						avatarUrl={avatar}
						showUserInfo={true}
						enableTilt={true}
						onContactClick={() => console.log("Contact clicked")}
					/>
				</div>

				<div className="col-span-2 flex items-center justify-start pl-6 pr-4 gap-4"> {/* Name and subtitle Container */}
					<BlurText
						text="MAHESH"
						delay={150}
						animateBy="letters"
						direction="top"
						onAnimationComplete={() => console.log('Animation completed!')}
						className="text-2xl person-name"
					/>
					<ShinyText 
						text="An AI/ML Engineer" 
						disabled={false} 
						speed={3} 
						className="text-lg text-gray-600 sub-title" 
					/>
				</div>
				<div className="col-span-3 row-start-2 about-me-text"> {/* about me Container */}
					<ScrambledText
						className="text-sm text-gray-700 leading-relaxed"
						radius={100}
						duration={1.2}
						speed={0.5}
						scrambleChars=".:"
					>
						I am currently an AI/ML Engineer with a year of experience at CDN Software Solutions,
						specializing in developing and deploying NLP models and AI agents. Proven ability to improve model performance and automate business processes.
						Proficient in Python, deep learning frameworks (PyTorch, TensorFlow), and cloud platforms (AWS).
						I am involved in all phases of the development cycle – from building proof of concept to delivering minimum viable products and scaling up production.
						Seeking a challenging Data Scientist/AI-ML Engineer role to leverage expertise in building and scaling AI solutions.
					</ScrambledText>
				</div>
				<div className="col-span-3 row-start-3">container #4</div>
				<div className="col-start-2 row-start-4">container #5</div>
			</div>
		</>
	);
}

export default Home;
