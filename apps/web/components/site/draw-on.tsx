"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** the marker beside each area draws on once, as the area arrives. the css
    only hides the stroke on scripted pages under no-preference motion, so
    without this (or with reduced motion) every stroke is simply there */
export function DrawOn() {
	const pathname = usePathname();

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new page brings new strokes to watch
	useEffect(() => {
		const strokes = document.querySelectorAll(".draw:not(.in)");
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
