"use client";

import { useEffect, useState } from "react";

import type { TocItem } from "@/lib/toc";

export type { TocItem } from "@/lib/toc";

/** the contents in the margin. the heading being read gets the area's
    stroke */
export function Toc({ items }: { items: TocItem[] }) {
	const [current, setCurrent] = useState<string | null>(null);

	useEffect(() => {
		const headings = items
			.map((item) => document.getElementById(item.id))
			.filter((heading): heading is HTMLElement => heading !== null);
		if (headings.length === 0) {
			return;
		}
		const visible = new Map<Element, boolean>();
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					visible.set(entry.target, entry.isIntersecting);
				}
				const first = headings.find((heading) => visible.get(heading));
				if (first) {
					setCurrent(first.id);
				}
			},
			{ rootMargin: "-20% 0px -70% 0px" }
		);
		for (const heading of headings) {
			observer.observe(heading);
		}
		return () => observer.disconnect();
	}, [items]);

	if (items.length === 0) {
		return null;
	}
	return (
		<nav aria-labelledby="toc-h" className="toc">
			<h2 className="toc-h" id="toc-h">
				on this page
			</h2>
			<ol>
				{items.map((item) => (
					<li className={item.sub ? "toc-sub" : undefined} key={item.id}>
						<a
							aria-current={current === item.id ? "true" : undefined}
							href={`#${item.id}`}
						>
							{item.label}
						</a>
					</li>
				))}
			</ol>
		</nav>
	);
}
