import type { ReactNode } from "react";

/**
 * Every long page shares one shape, inside the same frame as the header: an
 * overview column that stays in view (the heading, what the project is, the
 * facts, the demo film), and the story beside it, read top to bottom with
 * screens right where the text needs them. On phones the overview comes
 * first, then the story.
 */
export function StoryLayout({
	intro,
	aside,
	header,
	children,
}: {
	/** the page's heading and overview, in the panel */
	intro?: ReactNode;
	/** more for the panel under the heading (an index of the story) */
	aside?: ReactNode;
	/** media that opens the story */
	header?: ReactNode;
	children: ReactNode;
}) {
	return (
		<div className="pt-8 lg:grid lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-16">
			{/* on short windows a long overview scrolls on its own; lenis leaves it be */}
			<aside
				className="mb-12 space-y-10 border-border border-b pb-10 lg:sticky lg:top-24 lg:mb-0 lg:max-h-[calc(100svh-7rem)] lg:self-start lg:overflow-y-auto lg:border-b-0 lg:pb-8 lg:[scrollbar-width:none]"
				data-lenis-prevent
			>
				{intro}
				{aside}
			</aside>
			<div className="min-w-0 lg:pb-24">
				<div className="max-w-[46rem]">
					{header && <div className="mb-16">{header}</div>}
					{children}
				</div>
			</div>
		</div>
	);
}
