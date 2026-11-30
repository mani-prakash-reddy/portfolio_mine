// Renders a string where **bold** segments are emphasised. Keeps data files plain JSON.
function RichText({ text, className = "" }) {
	const parts = (text ?? "").split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
	return (
		<span className={className}>
			{parts.map((part, i) =>
				part.startsWith("**") ? (
					<strong key={i} className="font-semibold text-white">
						{part.slice(2, -2)}
					</strong>
				) : (
					<span key={i}>{part}</span>
				),
			)}
		</span>
	);
}

export default RichText;
