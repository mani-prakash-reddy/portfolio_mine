import React, { useRef } from 'react';
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import VariableProximity from "../blocks/TextAnimations/VariableProximity/VariableProximity";
import MermaidChart from "./MermaidChart";

const MarkdownRenderer = ({ content }) => {
	const containerRef = useRef(null);
	if (!content) return null;

	const lines = content.split('\n');
	const elements = [];
	let listItems = [];
	let inList = false;
	let inCodeBlock = false;
	let codeLanguage = '';
	let codeBlockLines = [];

	const renderInlineText = (text) => {
		const tokens = [];
		let remaining = text;
		let keyCounter = 0;

		while (remaining.length > 0) {
			// Image match ![alt](url)
			const imgMatch = remaining.match(/^!\[([^\]]*)\]\((.*?)\)/);
			if (imgMatch) {
				tokens.push(
					<div key={`img-${keyCounter++}`} className="flex justify-start w-full my-6">
						<img src={imgMatch[2]} alt={imgMatch[1]} className="max-w-full h-auto rounded-xl shadow-2xl border border-gray-800" />
					</div>
				);
				remaining = remaining.slice(imgMatch[0].length);
				continue;
			}

			// Link match [text](url)
			const linkMatch = remaining.match(/^\[([^\]]+)\]\((.*?)\)/);
			if (linkMatch) {
				tokens.push(
					<a key={`link-${keyCounter++}`} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 underline underline-offset-4 decoration-cyan-500/50 hover:decoration-cyan-400 transition-all font-medium inline-block mx-1">
						{linkMatch[1]}
					</a>
				);
				remaining = remaining.slice(linkMatch[0].length);
				continue;
			}

			// Bold match **text**
			const boldMatch = remaining.match(/^\*\*([^*]+)\*\*/);
			if (boldMatch) {
				tokens.push(
					<ShinyText 
						key={`bold-${keyCounter++}`} 
						text={boldMatch[1]} 
						disabled={false} 
						speed={3} 
						className="font-bold text-white inline-block" 
					/>
				);
				remaining = remaining.slice(boldMatch[0].length);
				continue;
			}

			// Italic match *text*
			const italicMatch = remaining.match(/^\*([^*]+)\*/);
			if (italicMatch) {
				tokens.push(
					<em key={`italic-${keyCounter++}`} className="italic text-cyan-200/80 inline">
						{italicMatch[1]}
					</em>
				);
				remaining = remaining.slice(italicMatch[0].length);
				continue;
			}

			// Find next special character
			const nextImg = remaining.indexOf('![');
			const nextLink = remaining.indexOf('[');
			const nextBold = remaining.indexOf('**');
			const nextItalic = remaining.indexOf('*');
			
			const indices = [nextImg, nextLink, nextBold, nextItalic].filter(i => i !== -1);
			const nextIndex = indices.length > 0 ? Math.min(...indices) : remaining.length;

			const plainText = remaining.slice(0, nextIndex);
			if (plainText) {
				tokens.push(
					<VariableProximity
						key={`text-${keyCounter++}`}
						label={plainText}
						className="variable-proximity-demo text-gray-300 inline text-lg"
						fromFontVariationSettings="'wght' 400, 'opsz' 9"
						toFontVariationSettings="'wght' 700, 'opsz' 40"
						containerRef={containerRef}
						radius={150}
						falloff="linear"
					/>
				);
			}
			remaining = remaining.slice(nextIndex);
		}
		
		return tokens;
	};
	lines.forEach((line, index) => {
		const trimmedLine = line.trim();

		// Handle Code Blocks
		if (trimmedLine.startsWith('```')) {
			if (inCodeBlock) {
				const codeContent = codeBlockLines.join('\n');
				
				if (codeLanguage === 'mermaid') {
					elements.push(<MermaidChart key={`code-${index}`} chart={codeContent} />);
				} else {
					elements.push(
						<div key={`code-${index}`} className="my-8 rounded-xl overflow-hidden shadow-2xl border border-gray-800 bg-black/80">
							<div className="flex items-center px-4 py-2 bg-gray-900 border-b border-gray-800">
								<div className="flex gap-2">
									<div className="w-3 h-3 rounded-full bg-red-500/80"></div>
									<div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
									<div className="w-3 h-3 rounded-full bg-green-500/80"></div>
								</div>
							</div>
							<pre className="p-4 overflow-x-auto">
								<code className="text-cyan-300 font-mono text-sm leading-relaxed whitespace-pre">
									{codeContent}
								</code>
							</pre>
						</div>
					);
				}
				inCodeBlock = false;
				codeBlockLines = [];
				codeLanguage = '';
			} else {
				inCodeBlock = true;
				codeLanguage = trimmedLine.slice(3).trim();
			}
			return;
		}

		if (inCodeBlock) {
			codeBlockLines.push(line);
			return;
		}

		// Handle Lists
		if (trimmedLine.startsWith('- ')) {
			inList = true;
			listItems.push(
				<li key={`li-${index}`} className="mb-3 leading-relaxed">
					{renderInlineText(trimmedLine.slice(2))}
				</li>
			);
			return;
		} else if (inList && trimmedLine === '') {
			elements.push(<ul key={`ul-${index}`} className="list-disc pl-6 mb-8 marker:text-cyan-500 space-y-2">{listItems}</ul>);
			listItems = [];
			inList = false;
			return;
		} else if (inList && !trimmedLine.startsWith('- ')) {
			elements.push(<ul key={`ul-${index}`} className="list-disc pl-6 mb-8 marker:text-cyan-500 space-y-2">{listItems}</ul>);
			listItems = [];
			inList = false;
		}

		if (trimmedLine === '') {
			return;
		}

		// Headers
		if (trimmedLine.startsWith('# ')) {
			elements.push(
				<div key={index} className="mb-8 mt-12">
					<BlurText 
						text={trimmedLine.slice(2)} 
						delay={50} 
						animateBy="words" 
						direction="top" 
						className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight font-display" 
					/>
				</div>
			);
		} else if (trimmedLine.startsWith('## ')) {
			elements.push(
				<h2 key={index} className="text-3xl sm:text-4xl font-bold text-white mb-6 mt-10 tracking-tight font-display">
					{renderInlineText(trimmedLine.slice(3))}
				</h2>
			);
		} else if (trimmedLine.startsWith('### ')) {
			elements.push(
				<h3 key={index} className="text-xl sm:text-2xl font-semibold text-cyan-400 mb-4 mt-8 tracking-wide">
					{renderInlineText(trimmedLine.slice(4))}
				</h3>
			);
		} else if (trimmedLine.startsWith('> ')) {
			elements.push(
				<blockquote key={index} className="border-l-4 border-cyan-500 pl-6 py-4 my-8 bg-cyan-950/20 italic rounded-r-xl shadow-inner">
					{renderInlineText(trimmedLine.slice(2))}
				</blockquote>
			);
		} else {
			elements.push(
				<div key={index} className="leading-relaxed mb-6">
					{renderInlineText(trimmedLine)}
				</div>
			);
		}
	});

	if (inList && listItems.length > 0) {
		elements.push(<ul key="ul-end" className="list-disc pl-6 mb-8 marker:text-cyan-500 space-y-2">{listItems}</ul>);
	}

	return (
		<div ref={containerRef} className="markdown-content w-full relative">
			{elements}
		</div>
	);
};

export default MarkdownRenderer;
