import type { ReactNode } from "react";

/**
 * The frame every page sits in: the header above, the footer below, and
 * the page between them, all on one width (packages/design .sj-frame).
 */
export function SiteChrome({
	children,
	footer,
	nav,
}: {
	children: ReactNode;
	footer: ReactNode;
	nav: ReactNode;
}) {
	return (
		<div className="flex min-h-screen w-full flex-col">
			{nav}
			<main className="sj-frame flex-1 pb-8" id="main-content" tabIndex={-1}>
				{children}
			</main>
			{footer}
		</div>
	);
}
