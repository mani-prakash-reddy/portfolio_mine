import GooeyNav from "../blocks/Components/GooeyNav/GooeyNav.jsx";
import { useLocation, useNavigate } from "react-router-dom";

function Navbar() {
	const navigate = useNavigate();
	const location = useLocation();

	const items = [
		{ label: "Home", href: "/" },
		{ label: "Skills", href: "/skills" },
		{ label: "Projects", href: "/projects" },
		{ label: "Blogs", href: "/blogs" },
		{ label: "Contact", href: "/contact" },
	];

	// Find the active index based on current path
	let activeIndex = items.findIndex((item) => item.href === location.pathname);

	// If we are on a project detail page, force the active index to 'Projects'
	if (activeIndex === -1 && location.pathname.startsWith('/project/')) {
		activeIndex = items.findIndex((item) => item.label === "Projects");
	}
	// If we are on a blog detail page, force the active index to 'Blogs'
	if (activeIndex === -1 && location.pathname.startsWith('/blogs/')) {
		activeIndex = items.findIndex((item) => item.label === "Blogs");
	}

	const handleNav = (href, event) => {
		event.preventDefault(); // Prevent default anchor behavior
		navigate(href);
	};

	return (
		<header className="menubar top-0 right-0 z-50 pt-2">
			<GooeyNav
				items={items.map((item) => ({
					...item,
					onClick: (event) => handleNav(item.href, event),
				}))}
				particleCount={15}
				particleDistances={[90, 10]}
				particleR={100}
				activeIndex={activeIndex === -1 ? 0 : activeIndex}
				animationTime={600}
				timeVariance={300}
				colors={[1, 2, 3, 1, 2, 3, 1, 4]}
			/>
		</header>
	);
}

export default Navbar;
