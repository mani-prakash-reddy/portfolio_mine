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
				<div className="flex items-center justify-center">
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

				<div className="col-span-2 flex items-center justify-start pl-6 pr-4 gap-4">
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
				<div className="col-span-3 row-start-2">container #3</div>
				<div className="col-span-3 row-start-3">container #4</div>
				<div className="col-start-2 row-start-4">container #5</div>
			</div>
		</>
	);
}

export default Home;
