/**
 * A token as a plain rgb() string, for the places css variables can't
 * reach: canvas fills and gsap colour tweens. tokens.css writes oklch, so
 * the value is painted onto one pixel and read back; it follows the theme
 * that is on the page right now.
 */
const BLACK = "rgb(0, 0, 0)"; // check-design-ignore: what an unreadable token falls back to, never painted on its own

export function tokenRgb(name: string, fallback = BLACK): string {
	const value = getComputedStyle(document.documentElement)
		.getPropertyValue(name)
		.trim();
	const ctx = document
		.createElement("canvas")
		.getContext("2d", { willReadFrequently: true });
	if (!(value && ctx)) {
		return fallback;
	}
	ctx.fillStyle = value;
	ctx.fillRect(0, 0, 1, 1);
	const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
	return `rgb(${r}, ${g}, ${b})`;
}

/** a font token (--font-display, --font-mono) as a family list for canvas */
export function tokenFont(name: string, fallback: string): string {
	return (
		getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
		fallback
	);
}
