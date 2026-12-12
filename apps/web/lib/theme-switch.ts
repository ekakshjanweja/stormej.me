/* the page's paper changes with a short cross-fade, not a hard cut: the
   class flips inside a view transition (::view-transition-* in site.css),
   then next-themes records the choice. with less motion asked for, or no
   view transitions, it flips at once */

type Theme = "dark" | "light";

export function switchTheme(next: Theme, setTheme: (theme: Theme) => void) {
	const apply = () => {
		document.documentElement.classList.toggle("dark", next === "dark");
		setTheme(next);
	};
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (reduced || typeof document.startViewTransition !== "function") {
		apply();
		return;
	}
	document.startViewTransition(apply);
}
