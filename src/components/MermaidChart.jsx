import React, { useEffect, useRef, useState } from 'react';

const MermaidChart = ({ chart }) => {
	const containerRef = useRef(null);
	const [mermaid, setMermaid] = useState(null);

	useEffect(() => {
		// Dynamically import mermaid from CDN
		import('https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs')
			.then((m) => {
				m.default.initialize({
					startOnLoad: false,
					theme: 'dark',
					securityLevel: 'loose',
					htmlLabels: true,
					fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
					themeVariables: {
						primaryColor: 'transparent',
						primaryTextColor: '#fff',
						primaryBorderColor: '#06b6d4', // cyan-500
						lineColor: '#67e8f9', // cyan-200
						secondaryColor: 'transparent',
						tertiaryColor: 'transparent',
					}
				});
				setMermaid(m.default);
			})
			.catch(err => console.error("Failed to load mermaid", err));
	}, []);

	useEffect(() => {
		if (mermaid && containerRef.current && chart) {
			// Clear loading state
			containerRef.current.innerHTML = '';
			
			const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
			mermaid.render(id, chart)
				.then(({ svg }) => {
					if (containerRef.current) {
						containerRef.current.innerHTML = svg;
					}
				})
				.catch(err => {
					console.error("Mermaid syntax error", err);
					if (containerRef.current) {
						containerRef.current.innerHTML = `<div class="text-red-400 p-4 border border-red-900/50 rounded-lg bg-red-950/20">Failed to render chart. Check syntax.</div>`;
					}
				});
		}
	}, [mermaid, chart]);

	return (
		<div className="mermaid-wrapper w-full flex justify-center my-10 overflow-x-auto relative">
			<style dangerouslySetInnerHTML={{__html: `
				/* Remove background of nodes and apply metallic border */
				.mermaid-chart .node rect,
				.mermaid-chart .node circle,
				.mermaid-chart .node ellipse,
				.mermaid-chart .node polygon,
				.mermaid-chart .node path {
					fill: transparent !important;
					stroke: #9ca3af !important;
					stroke-width: 1.5px !important;
				}

				/* Apply shiny text effect to labels */
				/* Apply shiny gradient effect to HTML labels (Static, no animation) */
				.mermaid-chart foreignObject {
					overflow: visible !important;
				}
				.mermaid-chart foreignObject div,
				.mermaid-chart foreignObject span,
				.mermaid-chart foreignObject p,
				.mermaid-chart .nodeLabel,
				.mermaid-chart .edgeLabel {
					color: transparent !important;
					background: linear-gradient(
						120deg,
						rgba(255, 255, 255, 0.6) 0%,
						rgba(255, 255, 255, 1) 50%,
						rgba(255, 255, 255, 0.6) 100%
					) !important;
					background-size: 100% 100% !important;
					-webkit-background-clip: text !important;
					background-clip: text !important;
				}
				
				/* Fallback for SVG text elements */
				.mermaid-chart text.nodeLabel,
				.mermaid-chart text.edgeLabel {
					fill: #e5e7eb !important;
					opacity: 0.9 !important;
				}
			`}} />
			<div 
				ref={containerRef} 
				className="mermaid-chart min-w-full md:min-w-0 p-2"
			>
				<div className="animate-pulse text-cyan-500/70 text-sm font-medium">Rendering diagram...</div>
			</div>
		</div>
	);
};

export default MermaidChart;
