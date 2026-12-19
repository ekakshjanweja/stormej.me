"use client";

import { AREAS, NAV_AREAS } from "@stormej/design/areas";
import { useEffect, useRef } from "react";
import { CLASSIC_LAYOUT } from "@/lib/layout";
import { HOME, LINKS, SITE } from "@/lib/strip/profile";
import { HeaderSound } from "./sfx";
import { ThemeButton } from "./theme-button";

const navItems = AREAS.filter((area) => NAV_AREAS.includes(area.id));

/* the main site's single keys (apps/web/components/site/site-header.tsx),
   so the colophon's list holds here too. each one leaves strip */
const SHORTCUT_PATHS: Record<string, string> = {
	a: "/about",
	b: "/blog",
	g: "/gear",
	h: "/",
	p: "/projects",
	v: "/trove",
	w: "/work",
};

const EDITABLE =
	"input, textarea, select, [contenteditable=''], [contenteditable='true']";

/** a bare key, pressed outside anything you type into */
const isPlainKey = (event: KeyboardEvent) => {
	const modified =
		event.ctrlKey || event.altKey || event.shiftKey || event.metaKey;
	const { target } = event;
	const typing = target instanceof Element && target.closest(EDITABLE) !== null;
	return !(modified || typing);
};

/** the main site's header, markup and classes for markup and classes:
    the unchanged logo tile and wordmark, the five areas on their inks, the
    theme switch. strip never shares a document with the classic layout, so every link is a plain <a>
    to stormej.me. strip adds its own class for the way it moves */
export function StripHeader({ className }: { className?: string }) {
	const ref = useRef<HTMLElement>(null);

	useEffect(() => {
		const header = ref.current;
		if (!header) {
			return;
		}
		const onScroll = () => {
			header.toggleAttribute("data-scrolled", window.scrollY > 8);
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (!isPlainKey(event)) {
				return;
			}
			const key = event.key.toLowerCase();
			const path = SHORTCUT_PATHS[key];
			if (path) {
				window.location.assign(path);
				return;
			}
			if (key === "t") {
				document.querySelector<HTMLButtonElement>(".theme-btn")?.click();
				return;
			}
			if (key === "r") {
				window.open(LINKS.resume, "_blank", "noopener");
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);

	return (
		<header
			className={className ? `masthead ${className}` : "masthead"}
			data-site-header
			ref={ref}
		>
			<div className="wrap masthead-in">
				<a
					aria-label="stormej, home"
					className="brand"
					data-site-brand
					href={HOME}
				>
					<span aria-hidden="true" className="brand-mark" />
					<span className="wordmark">stormej</span>
				</a>
				<nav aria-label="main" className="navlinks">
					{navItems.map((item) => (
						<a
							className={`a-${item.id}`}
							href={`${SITE}${item.href}`}
							key={item.id}
						>
							{item.label}
						</a>
					))}
				</nav>
				<div className="masthead-tools">
					<a
						className="layout-btn"
						href={CLASSIC_LAYOUT}
						title="switch to the stacked layout"
					>
						<svg
							aria-hidden="true"
							fill="none"
							stroke="currentColor"
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="1.6"
							viewBox="0 0 24 24"
						>
							<rect height="5" rx="1.5" width="16" x="4" y="4" />
							<rect height="5" rx="1.5" width="16" x="4" y="11" />
							<path d="M4 18h16" />
						</svg>
						<span className="sr-only">switch to the stacked layout</span>
					</a>
					<HeaderSound />
					<ThemeButton />
				</div>
			</div>
		</header>
	);
}
