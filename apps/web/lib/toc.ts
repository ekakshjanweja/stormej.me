import type { TOCItemType } from "fumadocs-core/toc";
import type { ReactNode } from "react";

export interface TocItem {
	id: string;
	label: ReactNode;
	sub?: boolean;
}

const LEADING_HASH = /^#/;

/** a page's sections from fumadocs' toc. some posts open their sections
    with #, others with ##, so the shallowest depth used is the top level
    and the one under it is indented */
export function tocFrom(toc: TOCItemType[]): TocItem[] {
	const depths = toc.map((item) => item.depth);
	const top = Math.min(...depths);
	return toc
		.filter((item) => item.depth === top || item.depth === top + 1)
		.map((item) => ({
			id: item.url.replace(LEADING_HASH, ""),
			label: item.title,
			sub: item.depth !== top,
		}));
}
