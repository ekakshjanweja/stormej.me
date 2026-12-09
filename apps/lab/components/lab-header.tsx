"use client";

import { AREAS, NAV_AREAS } from "@stormej/design/areas";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { withBase } from "@/lib/base";
import { LINKS, SITE } from "@/lib/profile";
import { HeaderSound } from "./sfx";
import { ThemeButton } from "./theme-button";

const navItems = AREAS.filter((area) => NAV_AREAS.includes(area.id));

/* the main site's single keys (apps/web/components/site/site-header.tsx),
   so the colophon's list holds here too. each one leaves the lab */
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
    theme switch. the lab is a separate app, so every link is a plain <a>
    to stormej.me. strip adds its own class for the way it moves */
export function LabHeader({ className }: { className?: string }) {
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
				window.location.assign(`${SITE}${path === "/" ? "" : path}`);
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
					href={SITE}
				>
					<Image
						alt=""
						height={30}
						loading="eager"
						src={withBase("/stormej.png")}
						unoptimized
						width={30}
					/>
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
					<HeaderSound />
					<ThemeButton />
				</div>
			</div>
		</header>
	);
}
