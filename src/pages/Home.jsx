import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { FadeIn, SlideIn, Particles } from '../components/AnimationComponents';

function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <FadeIn>
        <h1 className="text-5xl font-bold mb-6 text-white">To</h1>
      </FadeIn>
      
      <SlideIn direction="up" delay={0.3}>
        <Card className="w-full max-w-3xl bg-glass backdrop-blur-lg border border-gray-700 shadow-lg">
          <div className="p-4">
            <p className="text-xl text-gray-300 mb-4">
              {/* I'm a passionate developer specializing in modern web technologies. */}
            </p>
            <div className="flex justify-center gap-4 mt-6">
              <Button label="View Projects" icon="pi pi-folder-open" className="bg-accent hover:bg-[#00acc1]" />
              <Button label="Contact Me" icon="pi pi-envelope" className="bg-tertiary hover:bg-[#4f4f4f]" />
            </div>
          </div>
        </Card>
      </SlideIn>
      
      <Particles count={50} color="#00bcd4" className="fixed inset-0 -z-10" />
    </div>
  );
}

export default Home;
