import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PrimeReactProvider } from 'primereact/api';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Skills from './pages/Skills';
import Projects from './pages/Projects';
import './App.css';
// import Beams from './blocks/Backgrounds/Beams/Beams.jsx';
import ClickSpark from './blocks/Animations/ClickSpark/ClickSpark.jsx';

function App() {
  return (
    <>
      {/* Beams background as fixed, full-screen, behind all content */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        {/* <Beams
          beamWidth={2}
          beamHeight={15}
          beamNumber={12}
          lightColor="#ffffff"
          speed={2}
          noiseIntensity={1.75}
          scale={0.2}
          rotation={30}
        /> */}
      </div>
      {/* App content above the background, wrapped in ClickSpark */}
      <ClickSpark
        sparkColor="#fff"
        sparkSize={10}
        sparkRadius={15}
        sparkCount={8}
        duration={400}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <PrimeReactProvider>
            <Router>
              <Navbar />
              <div className="pt-24"> {/* Increased padding to account for floating navbar */}
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/skills" element={<Skills />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/contact" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-4xl">Contact Page</h1></div>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </Router>
          </PrimeReactProvider>
        </div>
      </ClickSpark>
    </>
  );
}

export default App;
