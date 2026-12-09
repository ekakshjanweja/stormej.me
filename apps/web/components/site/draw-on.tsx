"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** the marker beside each area, and the one under each heading, draws on
    once as it arrives. the css only hides the stroke on scripted pages
    under no-preference motion, so without this (or with reduced motion)
    every stroke is simply there */
const STROKES = ":is(.draw, .area-title, .page-title, .post-title):not(.in)";

export function DrawOn() {
	const pathname = usePathname();

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new page brings new strokes to watch
	useEffect(() => {
		const strokes = document.querySelectorAll(STROKES);
		if (strokes.length === 0) {
			return;
		}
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
		for (const stroke of strokes) {
			observer.observe(stroke);
		}
		return () => observer.disconnect();
	}, [pathname]);

	return null;
}
