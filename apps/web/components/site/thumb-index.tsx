"use client";

import { AREAS, areaForPath } from "@stormej/design/areas";
import { useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Link } from "@/components/site/link";
import { feedback } from "@/lib/feedback";
import { TROVE_ENABLED } from "@/lib/trove-config";

/* a tab pulled answers with a marker cap's click (when sound is on) and a tick */
const clickTab = () => feedback("tab");

const tabs = AREAS.filter((area) => TROVE_ENABLED || area.id !== "trove");

/* the areas the home page has a section for (app/(home)/page.tsx). on the
   home page their tabs jump down to it; trove's and watch's open the page */
const ON_HOME = new Set(["work", "projects", "blog", "publication", "about"]);

/** on the home page an area is current while it holds the middle of the
    screen; the nav links follow the same section (see useAreaSpy) */
export function useAreaSpy(enabled: boolean) {
	const [current, setCurrent] = useState<string | null>(null);

	useEffect(() => {
		if (!enabled) {
			setCurrent(null);
			return;
		}
		const sections = [...document.querySelectorAll<HTMLElement>("[data-area]")];
		if (sections.length === 0) {
			return;
		}
		const visible = new Map<Element, boolean>();
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					visible.set(entry.target, entry.isIntersecting);
				}
				const first = sections.find((section) => visible.get(section));
				setCurrent(first?.id ?? null);
			},
			{ rootMargin: "-30% 0px -60% 0px" }
		);
		for (const section of sections) {
			observer.observe(section);
		}
		return () => observer.disconnect();
	}, [enabled]);

	return current;
}

/** the book's coloured page-edge tabs. on the home page they jump to each
    area; everywhere else they open the area's own page. on phones they fold
    into a ribbon of inks along the top edge */
export function ThumbIndex() {
	const pathname = useLocation({ select: (location) => location.pathname });
	const onHome = pathname === "/";
	const spied = useAreaSpy(onHome);
	const current = onHome ? spied : areaForPath(pathname);

	return (
		<nav aria-label="index">
			<ul className="thumbs">
				{tabs.map((tab) => (
					<li key={tab.id}>
						<Link
							aria-current={current === tab.id ? "true" : undefined}
							className={`a-${tab.id}`}
							href={onHome && ON_HOME.has(tab.id) ? `#${tab.id}` : tab.href}
							onClick={clickTab}
						>
							<span>{tab.label}</span>
						</Link>
					</li>
				))}
			</ul>
		</nav>
	);
}
