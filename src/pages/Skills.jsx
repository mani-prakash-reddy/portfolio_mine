import InfiniteMenu from "../blocks/Components/InfiniteMenu/InfiniteMenu";
import BlurText from "../blocks/TextAnimations/BlurText/BlurText";
import ShinyText from "../blocks/TextAnimations/ShinyText/ShinyText";
import { useFetch } from "../hooks/useFetch";
import { useShortcuts } from "../lib/shortcuts";
import { useState } from "react";
import { useSeo } from "../seo/useSeo";
import { skillsMeta } from "../seo/meta";

function Skills() {
	const { data, loading, error } = useFetch(
		`${import.meta.env.BASE_URL}data/skills.json`
	);

	const infiniteSkills = data?.infiniteSkills ?? [];
	const skillsList = data?.skillsList ?? [];

	useSeo(skillsMeta());

	// The 3D menu is a canvas (mouse/touch only), so offer the same content as a plain list
	const [listView, setListView] = useState(false);
	useShortcuts("skills", [{ keys: ["l"], label: "Switch between 3D and list view", group: "This page", run: () => setListView((v) => !v) }]);

	if (listView) {
		return (
			<div className="mx-auto flex w-full max-w-5xl flex-col gap-8 pb-16 animate-in">
				<div className="flex flex-col items-center gap-4 text-center">
					<h1 className="font-display text-5xl font-bold tracking-tight text-white sm:text-6xl">My Skills</h1>
					<p className="max-w-2xl text-lg text-gray-300">Technologies and tools I use to build robust AI solutions.</p>
					<button type="button" onClick={() => setListView(false)} aria-keyshortcuts="l" className="rounded-full border border-gray-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:border-cyan-400 hover:bg-cyan-500/10">
						View in 3D <kbd className="ml-1 rounded border border-gray-600 px-1.5 font-mono text-xs">L</kbd>
					</button>
				</div>
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					{skillsList.map((group) => (
						<section key={group.title} className="surface-card flex flex-col gap-3 p-5 text-left">
							<h2 className="text-sm font-semibold uppercase tracking-widest text-cyan-400">{group.title}</h2>
							<ul className="flex flex-wrap gap-2">
								{group.items.map((item) => (
									<li key={item} className="rounded-lg border border-gray-700/50 bg-black/50 px-3 py-1 text-sm font-medium text-gray-200">{item}</li>
								))}
							</ul>
						</section>
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="fixed inset-0 w-screen h-[100dvh] overflow-hidden bg-transparent z-0 animate-in flex flex-col items-center justify-center sm:block sm:pt-0">
			{/* Header Section */}
			<div className="sm:absolute sm:top-24 sm:left-1/2 sm:-translate-x-1/2 flex flex-col items-center text-center gap-2 sm:gap-4 z-10 w-full px-4 sm:pointer-events-none mb-8 sm:mb-0 flex-shrink-0">
				<h1 className="contents">
				<BlurText
					as="span"
					text="My Skills"
					delay={100}
					animateBy="words"
					direction="top"
					className="text-5xl sm:text-[5rem] lg:text-[6rem] font-bold leading-none font-display tracking-tight"
				/>
				</h1>
				<div className="max-w-[90%] sm:max-w-2xl mx-auto">
					<ShinyText
						text="Technologies and tools I use to build robust AI solutions."
						disabled={false}
						speed={3}
						className="text-sm sm:text-xl text-gray-400 font-medium tracking-wide"
					/>
				</div>
			</div>

			<button type="button" onClick={() => setListView(true)} aria-keyshortcuts="l" className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full border border-gray-600 bg-black/70 px-5 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-cyan-400 hover:bg-cyan-500/10">
				View as list <kbd className="ml-1 rounded border border-gray-600 px-1.5 font-mono text-xs">L</kbd>
			</button>

			{/* The 3D menu is a canvas, which crawlers and screen readers can't read: mirror it as text */}
			<div className="sr-only">
				{skillsList.map((group) => (
					<section key={group.title}>
						<h2>{group.title}</h2>
						<ul>
							{group.items.map((item) => (
								<li key={item}>{item}</li>
							))}
						</ul>
					</section>
				))}
			</div>

			{/* Canvas Container */}
			<div className="relative sm:absolute sm:inset-0 w-[100vmin] h-[100vmin] sm:w-full sm:h-full mx-auto flex-shrink-0">
				{loading && (
					<div className="flex items-center justify-center h-full text-gray-400">
						Loading...
					</div>
				)}
				{error && (
					<div className="flex items-center justify-center h-full text-red-400">
						Failed to load skills data.
					</div>
				)}
				{!loading && !error && <InfiniteMenu items={infiniteSkills} />}
			</div>
		</div>
	);
}

export default Skills;
