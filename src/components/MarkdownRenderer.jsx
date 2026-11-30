import React, { useRef } from 'react';
import { Link } from "react-router-dom";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import MermaidChart from "./MermaidChart";
import CodeBlock, { CodeTabs } from "./CodeBlock";
import ChartBlock from "./blog/ChartBlock";
import WidgetBlock from "./blog/WidgetBlock";

const CALLOUTS = {
	NOTE: { title: "Note", icon: "ℹ", box: "border-sky-500/40 bg-sky-500/5", head: "text-sky-300" },
	TIP: { title: "Tip", icon: "✦", box: "border-emerald-500/40 bg-emerald-500/5", head: "text-emerald-300" },
	WARNING: { title: "Heads up", icon: "!", box: "border-amber-500/40 bg-amber-500/5", head: "text-amber-300" },
	SUMMARY: { title: "Key takeaways", icon: "★", box: "border-cyan-400/50 bg-cyan-400/5", head: "text-cyan-300" },
	EXPERIENCE: { title: "From my own projects", icon: "◆", box: "border-violet-500/40 bg-violet-500/5", head: "text-violet-300" },
};

// Splits "python title=\"x\"" style fence info into a language and the remaining attributes
const parseFence = (info) => {
	const [lang = "", ...rest] = info.trim().split(/\s+/);
	const attrs = rest.join(" ");
	const title = attrs.match(/title="([^"]*)"/)?.[1];
	return { lang, attrs, title };
};

const MarkdownRenderer = ({ content }) => {
	const containerRef = useRef(null);
	if (!content) return null;

	const lines = content.split('\n');
	const elements = [];
	let listItems = [];
	let inList = false;
	let listType = 'ul';
	let tableRows = [];
	let quoteLines = [];
	let inCodeBlock = false;
	let codeLanguage = '';
	let codeBlockLines = [];

	const renderInlineText = (text, { inherit = false } = {}) => {
		const tokens = [];
		let remaining = text;
		let keyCounter = 0;

		while (remaining.length > 0) {
			// Image match ![alt](url)
			const imgMatch = remaining.match(/^!\[([^\]]*)\]\((.*?)\)/);
			if (imgMatch) {
				tokens.push(
					<span key={`img-${keyCounter++}`} className="flex justify-start w-full my-6">
						<img src={imgMatch[2]} alt={imgMatch[1]} loading="lazy" decoding="async" className="max-w-full h-auto rounded-xl shadow-2xl border border-gray-800" />
					</span>
				);
				remaining = remaining.slice(imgMatch[0].length);
				continue;
			}

			// Link match [text](url)
			const linkMatch = remaining.match(/^\[([^\]]+)\]\((.*?)\)/);
			if (linkMatch) {
				const isExternal = /^https?:\/\//.test(linkMatch[2]);
				if (!isExternal && linkMatch[2].startsWith('/')) {
					tokens.push(
						<Link key={`link-${keyCounter++}`} to={linkMatch[2]} className="text-cyan-400 hover:text-cyan-300 underline underline-offset-4 decoration-cyan-500/50 hover:decoration-cyan-400 transition-all font-medium">
							{linkMatch[1]}
						</Link>
					);
					remaining = remaining.slice(linkMatch[0].length);
					continue;
				}
				tokens.push(
					<a key={`link-${keyCounter++}`} href={linkMatch[2]} {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="text-cyan-400 hover:text-cyan-300 underline underline-offset-4 decoration-cyan-500/50 hover:decoration-cyan-400 transition-all font-medium inline-block mx-1">
						{linkMatch[1]}
						{isExternal && <span className="sr-only"> (opens in a new tab)</span>}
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
						as="strong"
						key={`bold-${keyCounter++}`} 
						text={boldMatch[1]} 
						disabled={false} 
						speed={3} 
						className="font-bold text-white !inline" 
					/>
				);
				remaining = remaining.slice(boldMatch[0].length);
				continue;
			}

			// Inline code `text`
			const codeMatch = remaining.match(/^`([^`]+)`/);
			if (codeMatch) {
				tokens.push(
					<code key={`code-${keyCounter++}`} className="px-1.5 py-0.5 rounded-md bg-gray-800/80 border border-gray-700/60 text-cyan-300 text-[0.9em] font-mono">
						{codeMatch[1]}
					</code>
				);
				remaining = remaining.slice(codeMatch[0].length);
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
			const nextCode = remaining.indexOf('`');
			
			const indices = [nextImg, nextLink, nextBold, nextItalic, nextCode].filter(i => i !== -1);
			const nextIndex = indices.length > 0 ? Math.min(...indices) : remaining.length;

			const plainText = remaining.slice(0, nextIndex);
			if (plainText) {
				// Plain static text. (This used to be a VariableProximity per segment: one
				// requestAnimationFrame loop + per-letter spans each, which janks long posts
				// and fragments the text for screen readers and crawlers.)
				tokens.push(
					<span key={`text-${keyCounter++}`} className={inherit ? undefined : "text-gray-300 text-lg"}>
						{plainText}
					</span>
				);
			}
			remaining = remaining.slice(nextIndex);
		}
		
		return tokens;
	};
	const splitRow = (row) => row.replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
	const flushTable = (key) => {
		const [head, , ...body] = tableRows;
		elements.push(
			<div key={`table-${key}`} className="overflow-x-auto my-8 rounded-xl border border-gray-800">
				<table className="w-full text-left text-sm sm:text-base">
					<thead className="bg-gray-900/70 text-cyan-300">
						<tr>
							{splitRow(head).map((cell, i) => (
								<th key={i} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{renderInlineText(cell, { inherit: true })}</th>
							))}
						</tr>
					</thead>
					<tbody className="text-gray-300 divide-y divide-gray-800/80">
						{body.map((row, r) => (
							<tr key={r}>
								{splitRow(row).map((cell, i) => (
									<td key={i} className="px-4 py-3 align-top min-w-[8rem]">{renderInlineText(cell, { inherit: true })}</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		);
		tableRows = [];
	};

	const flushQuote = (key) => {
		const [first, ...rest] = quoteLines;
		const marker = first?.match(/^\[!(\w+)\]\s*(.*)$/);
		const kind = marker && CALLOUTS[marker[1].toUpperCase()];
		const body = (kind ? rest : quoteLines).filter((l) => l.trim() !== '');

		if (kind) {
			const isList = body.length > 0 && body.every((l) => /^[-*]\s+/.test(l));
			elements.push(
				<aside key={`quote-${key}`} role="note" className={`my-8 rounded-xl border border-l-4 ${kind.box} p-5`}>
					<p className={`mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest ${kind.head}`}>
						<span aria-hidden="true">{kind.icon}</span>
						{marker[2] || kind.title}
					</p>
					{isList ? (
						<ul className="list-disc space-y-2 pl-5 marker:text-cyan-400">
							{body.map((line, i) => <li key={i} className="leading-relaxed">{renderInlineText(line.replace(/^[-*]\s+/, ''))}</li>)}
						</ul>
					) : (
						<div className="space-y-3">
							{body.map((line, i) => <p key={i} className="leading-relaxed">{renderInlineText(line)}</p>)}
						</div>
					)}
				</aside>
			);
		} else {
			elements.push(
				<blockquote key={`quote-${key}`} className="my-8 space-y-3 rounded-r-xl border-l-4 border-cyan-500 bg-cyan-950/20 py-4 pl-6 shadow-inner">
					{body.map((line, i) => <p key={i} className="leading-relaxed italic">{renderInlineText(line)}</p>)}
				</blockquote>
			);
		}
		quoteLines = [];
	};

	const flushList = (key) => {
		const ListTag = listType;
		elements.push(
			<ListTag
				key={`list-${key}`}
				className={`${ListTag === 'ol' ? 'list-decimal' : 'list-disc'} pl-6 mb-8 marker:text-cyan-500 space-y-2`}>
				{listItems}
			</ListTag>
		);
		listItems = [];
		inList = false;
	};

	lines.forEach((line, index) => {
		const trimmedLine = line.trim();

		// Handle Code Blocks
		if (trimmedLine.startsWith('```')) {
			if (inCodeBlock) {
				const codeContent = codeBlockLines.join('\n');
				const fence = parseFence(codeLanguage);

				if (fence.lang === 'mermaid') {
					elements.push(<MermaidChart key={`code-${index}`} chart={codeContent} title={fence.title} />);
				} else if (fence.lang === 'chart') {
					try {
						elements.push(<ChartBlock key={`code-${index}`} spec={JSON.parse(codeContent)} />);
					} catch (err) {
						console.error('Invalid chart spec', err);
					}
				} else if (fence.lang === 'tabs') {
					// Sections are separated by "--- <language>" lines; the first one is the default
					const sections = codeContent
						.split(/^---\s*(\S+)\s*$/m)
						.slice(1)
						.reduce((acc, part, i, arr) => (i % 2 === 0 ? [...acc, { lang: part.toLowerCase(), code: (arr[i + 1] ?? '').replace(/^\n+|\n+$/g, '') }] : acc), []);
					elements.push(sections.length > 1
						? <CodeTabs key={`code-${index}`} sections={sections} />
						: <CodeBlock key={`code-${index}`} code={sections[0]?.code ?? codeContent} language={sections[0]?.lang} />);
				} else if (fence.lang === 'widget') {
					elements.push(<WidgetBlock key={`code-${index}`} name={fence.attrs} />);
				} else {
					elements.push(
						<CodeBlock key={`code-${index}`} code={codeContent} language={fence.lang} />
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

		if (!trimmedLine.startsWith('>') && quoteLines.length) flushQuote(index);

		// Handle tables (consecutive lines starting with "|")
		if (trimmedLine.startsWith('|')) {
			if (inList) flushList(index);
			tableRows.push(trimmedLine);
			return;
		} else if (tableRows.length) {
			flushTable(index);
		}

		// Handle lists (unordered "- " and ordered "1. ")
		const orderedMatch = trimmedLine.match(/^\d+\.\s+(.*)/);
		const isBullet = trimmedLine.startsWith('- ');
		if (isBullet || orderedMatch) {
			const type = isBullet ? 'ul' : 'ol';
			if (inList && listType !== type) flushList(index);
			inList = true;
			listType = type;
			listItems.push(
				<li key={`li-${index}`} className="mb-3 leading-relaxed">
					{renderInlineText(isBullet ? trimmedLine.slice(2) : orderedMatch[1])}
				</li>
			);
			return;
		} else if (inList) {
			flushList(index);
			if (trimmedLine === '') return;
		}

		if (trimmedLine === '') {
			return;
		}

		// Headers
		if (trimmedLine.startsWith('# ')) {
			elements.push(
				<h1 key={index} className="mb-8 mt-12">
					<BlurText 
						as="span"
						text={trimmedLine.slice(2)} 
						delay={50} 
						animateBy="words" 
						direction="top" 
						className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight font-display" 
					/>
				</h1>
			);
		} else if (trimmedLine.startsWith('## ')) {
			elements.push(
				<h2 key={index} className="text-3xl sm:text-4xl font-bold text-white mb-6 mt-10 tracking-tight font-display">
					{renderInlineText(trimmedLine.slice(3), { inherit: true })}
				</h2>
			);
		} else if (trimmedLine.startsWith('### ')) {
			elements.push(
				<h3 key={index} className="text-xl sm:text-2xl font-semibold text-cyan-400 mb-4 mt-8 tracking-wide">
					{renderInlineText(trimmedLine.slice(4), { inherit: true })}
				</h3>
			);
		} else if (trimmedLine.startsWith('>')) {
			quoteLines.push(trimmedLine.replace(/^>\s?/, ''));
			return;
		} else {
			elements.push(
				<p key={index} className="leading-relaxed mb-6">
					{renderInlineText(trimmedLine)}
				</p>
			);
		}
	});

	if (quoteLines.length) flushQuote('end');
	if (tableRows.length) flushTable('end');
	if (inList && listItems.length > 0) flushList('end');

	return (
		<div ref={containerRef} className="markdown-content w-full relative">
			{elements}
		</div>
	);
};

export default MarkdownRenderer;
