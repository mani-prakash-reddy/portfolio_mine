import { Card } from 'primereact/card';
import { ProgressBar } from 'primereact/progressbar';
import { SlideIn } from '../components/AnimationComponents';

function Skills() {
  const skills = [
    { name: 'JavaScript / TypeScript', level: 90 },
    { name: 'React', level: 85 },
    { name: 'CSS / Tailwind CSS', level: 80 },
    { name: 'Node.js', level: 75 },
    { name: 'UI/UX Design', level: 70 }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-4xl font-bold mb-8 text-white">Skills</h1>
      
      <div className="grid grid-cols-1 gap-8 w-full max-w-3xl">
        {skills.map((skill, index) => (
          <SlideIn direction="right" delay={index * 0.1} key={skill.name}>
            <Card className="bg-glass backdrop-blur-lg border border-gray-700 shadow-lg">
              <div className="p-4">
                <h3 className="text-xl font-medium mb-3 text-white">{skill.name}</h3>
                <ProgressBar 
                  value={skill.level} 
                  className="h-2.5 bg-secondary"
                  pt={{ 
                    value: { style: { backgroundColor: '#00bcd4' } }
                  }}
                />
              </div>
            </Card>
          </SlideIn>
        ))}
      </div>
    </div>
  );
}

export default Skills;
