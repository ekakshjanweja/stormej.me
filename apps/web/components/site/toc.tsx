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
		/* the current section is the last heading that has scrolled up to
		   just under the header; before the first one, none is current */
		const LINE = 120;
		let frame = 0;
		const update = () => {
			frame = 0;
			let last: string | null = null;
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top <= LINE) {
					last = heading.id;
				}
			}
			setCurrent(last);
		};
		const onScroll = () => {
			if (!frame) {
				frame = requestAnimationFrame(update);
			}
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			cancelAnimationFrame(frame);
		};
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
