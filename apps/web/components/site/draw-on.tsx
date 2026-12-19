"use client";

import { useLocation } from "@tanstack/react-router";
import { useEffect } from "react";

/** the marker beside each area, and the one under each short name, draws on
    once as it arrives. the css only hides the stroke on scripted pages
    under no-preference motion, so without this (or with reduced motion)
    every stroke is simply there. strokes that render later (strip's stage
    swapping in another project's name) are picked up as they appear */
const STROKES = ":is(.draw, .hl, .odo):not(.in)";

export function DrawOn() {
	const pathname = useLocation({ select: (location) => location.pathname });

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new page brings new strokes to watch
	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						entry.target.classList.add("in");
						observer.unobserve(entry.target);
					}
				}
			},
			{ rootMargin: "0px 0px -15% 0px" }
		);
		const watch = () => {
			for (const stroke of document.querySelectorAll(STROKES)) {
				observer.observe(stroke);
			}
		};
		watch();
		const added = new MutationObserver(watch);
		added.observe(document.body, { childList: true, subtree: true });
		return () => {
			added.disconnect();
			observer.disconnect();
		};
	}, [pathname]);

	return null;
}
