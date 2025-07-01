import { Link } from "react-router-dom";
import { Button } from "primereact/button";

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 flex justify-between items-center px-8 py-4 w-full bg-glass text-white z-50">
      <div className="text-xl font-bold text-[#00bcd4]">My Portfolio</div>
      <div className="flex gap-6">
        <Link to="/" className="hover:text-[#00bcd4] transition-colors">Home</Link>
        <Link to="/skills" className="hover:text-[#00bcd4] transition-colors">Skills</Link>
        <Link to="/projects" className="hover:text-[#00bcd4] transition-colors">Projects</Link>
      </div>
    </nav>
  );
}

export default Navbar;
