"use client";

import { useTheme } from "next-themes";
import { useCallback } from "react";
import { track } from "@/lib/analytics";
import { feedback } from "@/lib/feedback";
import { switchTheme } from "@/lib/theme-switch";

/** the sun and the moon are both in the markup; css shows the one that
    matches the class on <html>, so the first paint is already right */
export function ThemeButton() {
	const { resolvedTheme, setTheme } = useTheme();

	const toggle = useCallback(() => {
		const isDark = document.documentElement.classList.contains("dark");
		const next = isDark ? "light" : "dark";
		track("theme_toggled", { source: "button", to: next });
		switchTheme(next, setTheme);
		feedback(next);
	}, [setTheme]);

	return (
		<button
			aria-label={
				resolvedTheme === "dark"
					? "switch to light mode"
					: "switch to dark mode"
			}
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
