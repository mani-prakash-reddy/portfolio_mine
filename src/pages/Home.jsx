import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { FadeIn, SlideIn, Particles } from '../components/AnimationComponents';
import TiltedCard from "../blocks/Components/TiltedCard/TiltedCard";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import ScrambledText from "../blocks/TextAnimations/ScrambledText/ScrambledText";

function Home() {
  // Optional: handle animation complete for BlurText
  const handleAnimationComplete = () => {};
  return (
    <div className="flex flex-col min-h-screen h-screen">
      {/* Top half: split horizontally 1:2 */}
      <div className="flex flex-1">
        {/* Left: 1/3 width */}
        <div className="flex-1 flex items-center justify-center">
          <TiltedCard
            imageSrc="https://i.scdn.co/image/ab67616d0000b273d9985092cd88bffd97653b58-"
            altText=""
            captionText="name"
            containerHeight="300px"
            containerWidth="300px"
            imageHeight="300px"
            imageWidth="300px"
            rotateAmplitude={1}
            scaleOnHover={1.0}
            showMobileWarning={false}
            showTooltip={true}
            displayOverlayContent={true}
            // overlayContent={
            //   <p className="tilted-card-demo-text">
            //     Name
            //   </p>
            // }
          />
        </div>
        {/* Right: 2/3 width */}
        <div className="flex-[3] flex items-center justify-center" style={{fontSize: "8rem"}}>
          <BlurText
            text="----"
            delay={150}
            animateBy="letters"
            direction="top"
            onAnimationComplete={handleAnimationComplete}
            className="font-bold mb-8 myname-text"
          />
        </div>
      </div>
      {/* Bottom half: ScrambledText UI component */}
      <div className="flex-1 flex items-start justify-start">
        <ScrambledText
          className="scrambled-text text-start"
          radius={100}
          duration={1.2}
          speed={0.5}
          scrambleChars={'-/\\|_~!@#$%^&*()+=[]{};:\'",.<>?`'}
        >
          Lorem ipsum dolor sit amet consectetur adipisicing elit. 
          Similique pariatur dignissimos porro eius quam doloremque 
          et enim velit nobis maxime.
        </ScrambledText>
      </div>
    </div>
  );
}

export default Home;
