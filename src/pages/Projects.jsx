import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { FadeIn } from '../components/AnimationComponents';

function Projects() {
  const projects = [
    {
      title: 'Project Alpha',
      description: 'A modern web application with React and Node.js',
      image: 'https://via.placeholder.com/300x150?text=Project+Alpha',
      link: '#'
    },
    {
      title: 'Project Beta',
      description: 'Data visualization dashboard with real-time updates',
      image: 'https://via.placeholder.com/300x150?text=Project+Beta',
      link: '#'
    },
    {
      title: 'Project Gamma',
      description: 'Mobile app developed with React Native',
      image: 'https://via.placeholder.com/300x150?text=Project+Gamma',
      link: '#'
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-4xl font-bold mb-8 text-white">Projects</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
        {projects.map((project, index) => (
          <FadeIn key={project.title} delay={index * 0.2}>
            <Card 
              className="bg-glass backdrop-blur-lg border border-gray-700 shadow-lg h-full"
              header={<img alt={project.title} src={project.image} className="w-full" />}
            >
              <div className="p-4">
                <h3 className="text-xl font-medium mb-2 text-white">{project.title}</h3>
                <p className="text-gray-300 mb-4">{project.description}</p>
                <Button label="View Project" icon="pi pi-external-link" className="bg-accent hover:bg-[#00acc1]" />
              </div>
            </Card>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}

export default Projects;
