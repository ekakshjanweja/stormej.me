/**
 * The site palette: six colours per mode, edited in the vault and published
 * to the worker. They override the paper and ink of the highlighter tokens
 * (packages/design/tokens.css); the seven area inks are never touched.
 *
 * Palettes are versioned. Version 2 is the highlighter scheme; anything
 * stored before it (the old sage keys, with no version) is ignored, so an
 * old publish can never repaint the new site.
 */

export const COLOR_KEYS = [
	"background",
	"foreground",
	"surface",
	"muted",
	"border",
	"accent",
] as const;

export type ColorKey = (typeof COLOR_KEYS)[number];
export type ModeColors = Record<ColorKey, string>;
export interface SiteColors {
	dark: ModeColors;
	light: ModeColors;
	/** the scheme the colours were picked for; only PALETTE_VERSION is applied */
	version: typeof PALETTE_VERSION;
}

export const PALETTE_VERSION = 2;

export const COLOR_LABELS: Record<ColorKey, string> = {
	accent: "focus",
	background: "paper",
	border: "rules",
	foreground: "ink",
	muted: "quiet ink",
	surface: "paper 2",
};

const mode = (
	background: string,
	foreground: string,
	surface: string,
	muted: string,
	border: string,
	accent: string
): ModeColors => ({ accent, background, border, foreground, muted, surface });

/**
 * Ready-made palettes for the vault: the site's three tints (statement 15),
 * with dark paper pitch black as tokens.css has it. Each passes WCAG AA for
 * ink and quiet ink against its paper in both modes (ratios in the
 * comments). The first, warm, is tokens.css itself, to the hex, and the
 * site's default.
 *
 * Precedence: a palette published from the vault sets the site's default
 * (its :root:not(.dark) / :root.dark override beats the plain tokens); a
 * visitor's saved tint wins over it (tokens.css keys the tints on
 * data-tint, one attribute more specific).
 */
export const COLOR_PRESETS: {
	colors: SiteColors;
	hint: string;
	id: string;
	label: string;
}[] = [
	{
		// light: ink 17.0, quiet 5.2 · dark (pitch black): ink 17.8, quiet 7.6
		colors: {
			dark: mode(
				"#000000",
				"#eeece8",
				"#191817",
				"#9f9b94",
				"#292725",
				"#eeece8"
			),
			light: mode(
				"#fbfaf7",
				"#191816",
				"#f2f0eb",
				"#6c6962",
				"#e6e3dc",
				"#191816"
			),
			version: PALETTE_VERSION,
		},
		hint: "off-white paper with a little warmth: the default",
		id: "warm",
		label: "warm",
	},
	{
		// light: ink 17.3, quiet 5.1 · dark (pitch black): ink 17.9, quiet 7.6
		colors: {
			dark: mode(
				"#000000",
				"#ededed",
				"#171717",
				"#9c9c9c",
				"#272727",
				"#ededed"
			),
			light: mode(
				"#fafafa",
				"#161616",
				"#f0f0f0",
				"#6b6b6b",
				"#e4e4e4",
				"#161616"
			),
			version: PALETTE_VERSION,
		},
		hint: "pure grey, no cast: the five tab colours are the colour",
		id: "neutral",
		label: "neutral",
	},
	{
		// light: ink 17.0, quiet 5.2 · dark (pitch black): ink 18.1, quiet 7.7
		colors: {
			dark: mode(
				"#000000",
				"#eceef1",
				"#16181b",
				"#989da6",
				"#25282d",
				"#eceef1"
			),
			light: mode(
				"#f8f9fb",
				"#15171a",
				"#eef0f3",
				"#646971",
				"#e1e4e9",
				"#15171a"
			),
			version: PALETTE_VERSION,
		},
		hint: "a tint of blue in the greys: paper like a screen, slate ink",
		id: "cool",
		label: "cool",
	},
];

/** the warm tint; tokens.css carries the same values */
export const DEFAULT_COLORS: SiteColors = (
	COLOR_PRESETS[0] as (typeof COLOR_PRESETS)[number]
).colors;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export const isHexColor = (value: unknown): value is string =>
	typeof value === "string" && HEX_COLOR.test(value);

const asRecord = (input: unknown): Record<string, unknown> =>
	input && typeof input === "object" ? (input as Record<string, unknown>) : {};

function normalizeMode(input: unknown, fallback: ModeColors): ModeColors {
	const source = asRecord(input);
	const result = { ...fallback };
	for (const key of COLOR_KEYS) {
		const value = source[key];
		if (isHexColor(value)) {
			result[key] = value.toLowerCase();
		}
	}
	return result;
}

/**
 * Anything (stored json, a request body) in, a valid version 2 palette out.
 * Only #rrggbb strings ever reach the generated css. This is what the vault
 * writes, so whatever it publishes is stamped with the current version.
 */
export function normalizeColors(input: unknown): SiteColors {
	const source = asRecord(input);
	return {
		dark: normalizeMode(source.dark, DEFAULT_COLORS.dark),
		light: normalizeMode(source.light, DEFAULT_COLORS.light),
		version: PALETTE_VERSION,
	};
}

/**
 * A stored palette as the site should use it: applied only when it was
 * saved under the current scheme, otherwise the default.
 */
export function storedColors(input: unknown): SiteColors {
	return asRecord(input).version === PALETTE_VERSION
		? normalizeColors(input)
		: DEFAULT_COLORS;
}

export const sameColors = (a: SiteColors, b: SiteColors) =>
	COLOR_KEYS.every(
		(key) => a.light[key] === b.light[key] && a.dark[key] === b.dark[key]
	);

const mix = (colour: string, share: number, base: string) =>
	`color-mix(in oklab, ${colour} ${share}%, ${base})`;

/* the in-between steps of tokens.css (ink-2, paper-3, rule-2) sit at about
   these shares between the six, in both modes, so a custom palette keeps
   the same ladder */
const INK_2_SHARE = 66;
/* paper-3 sits nearer the surface in light, so quiet ink keeps AA on it */
const PAPER_3_SHARE = { dark: 50, light: 75 } as const;
const RULE_2_SHARE = 87;

function modeVariables(colors: ModeColors, theme: "dark" | "light") {
	const { accent, background, border, foreground, muted, surface } = colors;
	return [
		`--paper:${background}`,
		`--paper-2:${surface}`,
		`--paper-3:${mix(surface, PAPER_3_SHARE[theme], border)}`,
		`--ink:${foreground}`,
		`--ink-2:${mix(muted, INK_2_SHARE, foreground)}`,
		`--ink-3:${muted}`,
		`--rule:${border}`,
		`--rule-2:${mix(border, RULE_2_SHARE, foreground)}`,
		`--on-solid:${background}`,
		`--focus:${accent}`,
	].join(";");
}

/**
 * Overrides for packages/design/tokens.css. Scoped with :not(.dark) / .dark
 * so a light override never leaks into dark mode, whatever order they load
 * in, and specific enough to win over the tokens.
 */
export const colorsCss = (colors: SiteColors) =>
	[
		`:root:not(.dark){${modeVariables(colors.light, "light")}}`,
		`:root.dark{${modeVariables(colors.dark, "dark")}}`,
	].join("\n");
