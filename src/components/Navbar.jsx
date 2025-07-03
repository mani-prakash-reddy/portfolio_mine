import GooeyNav from '../blocks/Components/GooeyNav/GooeyNav.jsx';
import { useLocation, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const items = [
    { label: "Home", href: "/" },
    { label: "Skills", href: "/skills" },
    { label: "Projects", href: "/projects" },
    { label: "Contact", href: "/contact" },
  ];

  // Find the active index based on current path
  const activeIndex = items.findIndex(item => item.href === location.pathname);

  const handleNav = (href, event) => {
    event.preventDefault(); // Prevent default anchor behavior
    navigate(href);
  };

  return (
    <div className="fixed menubar top-0 right-0 z-50 p-4">
      <GooeyNav
        items={items.map((item, idx) => ({
          ...item,
          onClick: (event) => handleNav(item.href, event)
        }))}
        particleCount={15}
        particleDistances={[90, 10]}
        particleR={100}
        initialActiveIndex={activeIndex === -1 ? 0 : activeIndex}
        animationTime={600}
        timeVariance={300}
        colors={[1, 2, 3, 1, 2, 3, 1, 4]}
      />
    </div>
  );
}

export default Navbar;
