"use client";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useState } from "react";
import { track } from "@/lib/analytics";

/* a square, half filled: the same toggle on every page of both apps */
export function ModeToggle() {
	const { resolvedTheme, setTheme } = useTheme();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const toggleTheme = useCallback(() => {
		if (!mounted) {
			return;
		}
		const next = resolvedTheme === "dark" ? "light" : "dark";
		track("theme_toggled", { source: "button", to: next });
		setTheme(next);
	}, [mounted, resolvedTheme, setTheme]);

	return (
		<button
			aria-label={
				mounted && resolvedTheme === "dark"
					? "Switch to light mode"
					: "Switch to dark mode"
			}
			className="sj-icon-btn"
			disabled={!mounted}
			onClick={toggleTheme}
			type="button"
		>
			<span aria-hidden="true" className="sj-mode-glyph" />
		</button>
	);
}
