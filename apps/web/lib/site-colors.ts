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
 * Ready-made palettes for the vault. Each passes WCAG AA for ink and quiet
 * ink against its paper in both modes (ratios in the comments). The first
 * is tokens.css itself, to the hex.
 */
export const COLOR_PRESETS: {
	colors: SiteColors;
	hint: string;
	id: string;
	label: string;
}[] = [
	{
		// light: ink 16.4, quiet 5.5 · dark (pitch black): ink 17.6, quiet 6.8
		colors: {
			dark: mode(
				"#000000",
				"#ebebeb",
				"#121212",
				"#929292",
				"#222222",
				"#ebebeb"
			),
			light: mode(
				"#f8f5f1",
				"#1c1712",
				"#efece6",
				"#68625c",
				"#ddd8d2",
				"#1c1712"
			),
			version: PALETTE_VERSION,
		},
		hint: "warm paper, near-black ink: the highlighter default",
		id: "paper",
		label: "paper",
	},
	{
		// light: ink 14.4, quiet 5.9 · dark: ink 13.6, quiet 6.9
		colors: {
			dark: mode(
				"#191815",
				"#e4e1d9",
				"#23221e",
				"#a4a199",
				"#373531",
				"#e4e1d9"
			),
			light: mode(
				"#edeae1",
				"#1d1a15",
				"#e3e0d6",
				"#5c5751",
				"#cfccc3",
				"#1d1a15"
			),
			version: PALETTE_VERSION,
		},
		hint: "a greyer, softer sheet, like newsprint",
		id: "newsprint",
		label: "newsprint",
	},
	{
		// light: ink 19.4, quiet 8.0 · dark: ink 19.0, quiet 9.2
		colors: {
			dark: mode(
				"#040403",
				"#f9f6f2",
				"#0d0b09",
				"#b1ada8",
				"#24211f",
				"#f9f6f2"
			),
			light: mode(
				"#fefdfb",
				"#0e0a07",
				"#f5f4f0",
				"#534f4a",
				"#dddad6",
				"#0e0a07"
			),
			version: PALETTE_VERSION,
		},
		hint: "white paper, black ink: the most contrast",
		id: "stark",
		label: "stark",
	},
];

/** the highlighter paper; tokens.css carries the same values */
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
const PAPER_3_SHARE = 50;
const RULE_2_SHARE = 87;

function modeVariables(colors: ModeColors) {
	const { accent, background, border, foreground, muted, surface } = colors;
	return [
		`--paper:${background}`,
		`--paper-2:${surface}`,
		`--paper-3:${mix(surface, PAPER_3_SHARE, border)}`,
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
		`:root:not(.dark){${modeVariables(colors.light)}}`,
		`:root.dark{${modeVariables(colors.dark)}}`,
	].join("\n");
