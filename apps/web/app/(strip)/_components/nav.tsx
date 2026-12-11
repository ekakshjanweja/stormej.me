"use client";

import { useEffect } from "react";
import { StripHeader } from "@/components/strip/strip-header";
import { SIDEWAYS } from "../_lib/gsap";

/* stacked, the chrome steps aside once you're past this and heading down */
const AWAY_AFTER_PX = 80;
/* a scroll this small either way changes nothing, so a resting thumb
   doesn't flicker it */
const AWAY_SLOP_PX = 6;

/** stacked, the page runs under the header and the look picker, so they
    slide away while you read down and come back the moment you scroll up.
    sideways, the panels leave room for them and they stay put */
const useChromeAway = () => {
	useEffect(() => {
		const root = document.documentElement;
		const media = window.matchMedia(SIDEWAYS);
		let last = window.scrollY;
		const update = () => {
			const y = window.scrollY;
			if (media.matches || y < AWAY_AFTER_PX) {
				delete root.dataset.chromeAway;
			} else if (y - last > AWAY_SLOP_PX) {
				root.dataset.chromeAway = "";
			} else if (last - y > AWAY_SLOP_PX) {
				delete root.dataset.chromeAway;
			} else {
				return;
			}
			last = y;
		};
		window.addEventListener("scroll", update, { passive: true });
		media.addEventListener("change", update);
		return () => {
			window.removeEventListener("scroll", update);
			media.removeEventListener("change", update);
			delete root.dataset.chromeAway;
		};
	}, []);
};

/** stormej.me's header, the one strip wears: the logo tile and wordmark,
    the five areas on their inks, the theme switch. `.nav` is strip's: it
    pins the header to the top and lets it step aside */
export function Nav() {
	useChromeAway();
	return <StripHeader className="nav" />;
}
