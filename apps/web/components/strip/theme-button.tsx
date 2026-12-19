"use client";

import { useCallback, useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "@/lib/strip/theme";

const SYSTEM_DARK = "(prefers-color-scheme: dark)";

const saved = () => {
	try {
		return localStorage.getItem(THEME_STORAGE_KEY);
	} catch {
		return null;
	}
};

/** the paper changes with a short cross-fade (a view transition, as on
    stormej.me: apps/web/lib/theme-switch.ts); with less motion asked for,
    or no view transitions, the class swaps in one frame (.no-tx) */
const apply = (dark: boolean) => {
	const root = document.documentElement;
	const flip = () => root.classList.toggle("dark", dark);
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (!reduced && typeof document.startViewTransition === "function") {
		document.startViewTransition(flip);
		return;
	}
	root.classList.add("no-tx");
	flip();
	requestAnimationFrame(() =>
		requestAnimationFrame(() => root.classList.remove("no-tx"))
	);
};

/** the web's theme switch (apps/web/components/site/theme-button.tsx)
    without next-themes. the sun and the moon are both in the markup; css
    shows the one that matches the class the gate already set */
export function ThemeButton() {
	const [dark, setDark] = useState(false);

	useEffect(() => {
		setDark(document.documentElement.classList.contains("dark"));
		/* no saved choice: follow the system while the page is open */
		const media = window.matchMedia(SYSTEM_DARK);
		const onChange = () => {
			const mode = saved();
			if (mode === "light" || mode === "dark") {
				return;
			}
			apply(media.matches);
			setDark(media.matches);
		};
		media.addEventListener("change", onChange);
		return () => media.removeEventListener("change", onChange);
	}, []);

	const toggle = useCallback(() => {
		const next = !document.documentElement.classList.contains("dark");
		apply(next);
		setDark(next);
		try {
			localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
		} catch {
			/* storage off: the switch still holds for this page */
		}
	}, []);

	return (
		<button
			aria-label={dark ? "switch to light mode" : "switch to dark mode"}
			className="theme-btn"
			onClick={toggle}
			suppressHydrationWarning
			type="button"
		>
			<svg
				aria-hidden="true"
				className="sun"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.6"
				viewBox="0 0 24 24"
			>
				<circle cx="12" cy="12" r="4" />
				<path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
			</svg>
			<svg
				aria-hidden="true"
				className="moon"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.6"
				viewBox="0 0 24 24"
			>
				<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
			</svg>
		</button>
	);
}
