/*
	Installed from https://reactbits.dev/default/
*/

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

import "./ScrambledText.css";
import { prefersReducedMotion } from "../../../lib/motion";

gsap.registerPlugin(SplitText, ScrambleTextPlugin);

const ScrambledText = ({
	radius = 100,
	duration = 1.2,
	speed = 0.5,
	scrambleChars = ".:",
	className = "",
	style = {},
	children,
}) => {
	const rootRef = useRef(null);
	const charsRef = useRef([]);

	useEffect(() => {
		if (!rootRef.current) return;
		// Skip the hover effect for users who prefer reduced motion
		if (prefersReducedMotion()) return;
		const pEl = rootRef.current.querySelector("p");
		// Ensure the paragraph contains the latest plain text before SplitText runs.
		if (pEl && typeof children === "string") {
			pEl.textContent = children;
		}

		let split;
		try {
			split = SplitText.create(pEl, {
				// Wrap chars inside word spans so lines only break between words
				type: "words,chars",
				wordsClass: "word",
				charsClass: "char",
			});
		} catch (err) {
			if (import.meta?.env?.DEV)
				console.error("[ScrambledText] SplitText.create failed", err);
			return;
		}
		charsRef.current = split.chars;

		charsRef.current.forEach((c) => {
			gsap.set(c, {
				display: "inline-block",
				attr: { "data-content": c.innerHTML },
			});
		});

		const handleMove = (e) => {
			charsRef.current.forEach((c) => {
				const { left, top, width, height } = c.getBoundingClientRect();
				const dx = e.clientX - (left + width / 2);
				const dy = e.clientY - (top + height / 2);
				const dist = Math.hypot(dx, dy);

				if (dist < radius) {
					gsap.to(c, {
						overwrite: true,
						duration: duration * (1 - dist / radius),
						scrambleText: {
							text: c.dataset.content || "",
							chars: scrambleChars,
							speed,
						},
						ease: "none",
					});
				}
			});
		};

		const el = rootRef.current;
		el.addEventListener("pointermove", handleMove);

		return () => {
			el.removeEventListener("pointermove", handleMove);
			split.revert();
		};
	}, [radius, duration, speed, scrambleChars, children]);

	return (
		<div ref={rootRef} className={`text-block ${className}`} style={style}>
			<p>{children}</p>
		</div>
	);
};

export default ScrambledText;
