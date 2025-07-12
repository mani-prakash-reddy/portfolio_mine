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
				<div>
					<ProfileCard
						name="Javi A. Torres"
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

				<div className="col-span-2">2</div>
				<div className="col-span-3 row-start-2">3</div>
				<div className="col-span-3 row-start-3">4</div>
				<div className="col-start-2 row-start-4">7</div>
			</div>
		</>
	);
}

export default Home;
