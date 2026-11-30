import { useState, useEffect, useId } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Long lines scroll horizontally, so the <pre> must be reachable by keyboard
const FocusablePre = ({ children, ...props }) => (
	<pre {...props} tabIndex={0} aria-label="Code">
		{children}
	</pre>
);

const CodeBlock = ({ code, language }) => {
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		navigator.clipboard.writeText(code);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className="code-metal my-6 rounded-lg overflow-hidden">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-2 bg-gradient-to-b from-white/[0.09] to-white/[0.03] border-b border-white/15">
				<span className="text-xs text-gray-400 font-mono lowercase">
					{language || 'text'}
				</span>
				<button 
					onClick={handleCopy}
					className="text-xs text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5"
					title="Copy code"
				>
					{copied ? (
						<>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<polyline points="20 6 9 17 4 12"></polyline>
							</svg>
							<span>Copied!</span>
						</>
					) : (
						<>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
								<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
							</svg>
							<span>Copy</span>
						</>
					)}
				</button>
			</div>
			{/* Code */}
			<SyntaxHighlighter
				PreTag={FocusablePre}
				language={language || 'text'}
				style={vscDarkPlus}
				customStyle={{
					margin: 0,
					padding: '1rem',
					background: 'transparent',
					fontSize: '0.875rem',
					lineHeight: '1.6',
				}}
			>
				{code}
			</SyntaxHighlighter>
		</div>
	);
};

const LABELS = { python: 'Python', typescript: 'TypeScript', javascript: 'JavaScript', ts: 'TypeScript', js: 'JavaScript', bash: 'Bash', json: 'JSON', java: 'Java', go: 'Go' };
const PREF_KEY = 'preferred-code-lang';
const PREF_EVENT = 'preferred-code-lang-change';

/**
 * Several languages for the same snippet, as tabs. The first section is the default
 * (Python in these posts). The reader's choice is remembered and applied to every other
 * tabbed block on the page.
 */
export const CodeTabs = ({ sections }) => {
	const langs = sections.map((s) => s.lang);
	const [pref, setPref] = useState(() => (typeof localStorage !== 'undefined' ? localStorage.getItem(PREF_KEY) : null));
	const [copied, setCopied] = useState(false);
	const tabId = useId().replace(/:/g, '');

	useEffect(() => {
		const onChange = (e) => setPref(e.detail);
		window.addEventListener(PREF_EVENT, onChange);
		return () => window.removeEventListener(PREF_EVENT, onChange);
	}, []);

	const active = sections.find((s) => s.lang === pref) ?? sections[0];

	const choose = (lang) => {
		try { localStorage.setItem(PREF_KEY, lang); } catch { /* storage unavailable */ }
		window.dispatchEvent(new CustomEvent(PREF_EVENT, { detail: lang }));
	};

	const copy = () => {
		navigator.clipboard.writeText(active.code);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className="code-metal my-6 rounded-lg overflow-hidden">
			<div className="flex items-center justify-between gap-2 px-2 py-1.5 bg-gradient-to-b from-white/[0.09] to-white/[0.03] border-b border-white/15">
				<div
					role="tablist"
					aria-label="Code language"
					className="flex gap-1"
					onKeyDown={(e) => {
						if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
						e.preventDefault();
						const i = langs.indexOf(active.lang);
						const next = e.key === "Home" ? 0 : e.key === "End" ? langs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + langs.length) % langs.length;
						choose(langs[next]);
						e.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
					}}>
					{langs.map((lang) => (
						<button
							key={lang}
							role="tab"
							type="button"
							id={`${tabId}-tab-${lang}`}
							aria-controls={`${tabId}-panel`}
							aria-selected={active.lang === lang}
							tabIndex={active.lang === lang ? 0 : -1}
							onClick={() => choose(lang)}
							className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
								active.lang === lang ? 'bg-cyan-400/15 text-cyan-300' : 'text-gray-400 hover:text-gray-200'
							}`}>
							{LABELS[lang] ?? lang}
						</button>
					))}
				</div>
				<button type="button" onClick={copy} className="mr-2 text-xs text-gray-400 hover:text-cyan-400 transition-colors" title="Copy code">
					{copied ? 'Copied!' : 'Copy'}
				</button>
			</div>
			<div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-tab-${active.lang}`}>
				<SyntaxHighlighter
					PreTag={FocusablePre}
					language={active.lang}
					style={vscDarkPlus}
					customStyle={{ margin: 0, padding: '1rem', background: 'transparent', fontSize: '0.875rem', lineHeight: '1.6' }}>
					{active.code}
				</SyntaxHighlighter>
			</div>
		</div>
	);
};

export default CodeBlock;
