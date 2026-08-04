import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const CodeBlock = ({ code, language }) => {
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		navigator.clipboard.writeText(code);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className="my-6 rounded-lg overflow-hidden border border-gray-700 bg-[#0d1117] shadow-lg">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-gray-700">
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

export default CodeBlock;
