"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** pages that stand alone: no navbar, no footer, their own layout */
const BARE_ROUTES = new Set(["/about"]);

/** every detail page runs its content beside a pinned heading (StoryLayout),
 *  so they all open up to nearly the full width on large screens */
const WIDE_ROUTE = /^\/(work|projects|blog|publications|trove)\/[^/]+\/?$/;

/**
 * The column every page sits in, with the navbar above and the footer
 * below. Bare routes get the page and nothing else.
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
	const pathname = usePathname();

	if (BARE_ROUTES.has(pathname)) {
		return (
			<main id="main-content" tabIndex={-1}>
				{children}
			</main>
		);
	}

	const wide = WIDE_ROUTE.test(pathname);

	/* the header and footer run the full frame on every page; only the
	   column between them changes width */
	return (
		<div className="flex min-h-screen w-full flex-col">
			{nav}
			<main
				className={cn(
					"mx-auto w-full flex-1 px-4 pb-8 md:max-w-3xl lg:max-w-5xl",
					wide && "lg:max-w-6xl lg:px-10 lg:pb-0 xl:max-w-[84rem]"
				)}
				id="main-content"
				tabIndex={-1}
			>
				{children}
			</main>
			{/* beside the fixed overview panel, the footer keeps to the right */}
			<div className={cn(wide && "lg:pl-(--story-panel)")}>{footer}</div>
		</div>
	);
}
