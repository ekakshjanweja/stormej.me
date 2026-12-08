"use client";

import { THEME_KEY } from "@stormej/design/nav";

/* the site's mode toggle for the lab, which has no theme provider: flips
   the class THEME_GATE set before paint and saves the choice under the key
   apps/web's next-themes reads, so it follows the visitor across apps */
const toggle = () => {
	const root = document.documentElement;
	const dark = !root.classList.contains("dark");
	root.classList.toggle("dark", dark);
	root.classList.toggle("light", !dark);
	root.style.colorScheme = dark ? "dark" : "light";
	try {
		localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
	} catch {
		/* storage blocked: the choice lasts this page */
	}
};

export function ModeToggle() {
	return (
		<button
			aria-label="Switch light or dark mode"
			className="sj-icon-btn"
			onClick={toggle}
			type="button"
		>
			<span aria-hidden="true" className="sj-mode-glyph" />
		</button>
	);
}
