/*
	Installed from https://reactbits.dev/default/
*/

import "./ShinyText.css";

const ShinyText = ({
	as: Tag = "div",
	text,
	disabled = false,
	speed = 5,
	className = "",
	onClick,
	asButton = false,
}) => {
	const animationDuration = `${speed}s`;

	const Component = asButton ? "button" : Tag;

	return (
		<Component
			className={`shiny-text ${disabled ? "disabled" : ""} ${
				asButton ? "shiny-button" : ""
			} ${className}`}
			style={{ animationDuration }}
			onClick={onClick}
			disabled={disabled && asButton}>
			{text}
		</Component>
	);
};

export default ShinyText;
