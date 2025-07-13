import { useEffect, useRef } from "react";
import "./PixelCard.css";

export default function PixelCardSimple({ variant = "default", className = "", children }) {
	const containerRef = useRef(null);
	const canvasRef = useRef(null);

	const VARIANTS = {
		default: {
			colors: "#f8fafc,#f1f5f9,#cbd5e1",
		},
		blue: {
			colors: "#e0f2fe,#7dd3fc,#0ea5e9",
		},
	};

	const variantCfg = VARIANTS[variant] || VARIANTS.default;

	useEffect(() => {
		if (!containerRef.current || !canvasRef.current) return;

		const rect = containerRef.current.getBoundingClientRect();
		const width = Math.floor(rect.width);
		const height = Math.floor(rect.height);

		if (width <= 0 || height <= 0) return;

		const ctx = canvasRef.current.getContext("2d");
		if (!ctx) return;

		canvasRef.current.width = width;
		canvasRef.current.height = height;

		// Draw simple static pattern
		const colors = variantCfg.colors.split(",");
		ctx.clearRect(0, 0, width, height);

		for (let x = 0; x < width; x += 10) {
			for (let y = 0; y < height; y += 10) {
				const color = colors[Math.floor(Math.random() * colors.length)];
				ctx.fillStyle = color;
				ctx.fillRect(x, y, 2, 2);
			}
		}
	}, [variantCfg.colors]);

	return (
		<div ref={containerRef} className={`pixel-card ${className}`}>
			<canvas
				className="pixel-canvas"
				ref={canvasRef}
				style={{ position: "absolute", inset: 0, zIndex: 0 }}
			/>
			<div style={{ position: "relative", zIndex: 1 }}>{children}</div>
		</div>
	);
}
