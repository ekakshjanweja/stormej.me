#!/usr/bin/env node
/* checks wcag contrast for every pair the highlighter language puts on
   screen, in light and dark, straight from packages/design/tokens.css.
   text needs 4.5:1, the focus ring 3:1. inks are strokes behind ink text,
   so ink text has to read on every ink.

   node scripts/check-contrast.mjs [tokens.css]
   no deps, node 22. exits 1 when any pair falls short. */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const FILE = process.argv[2] ?? join(ROOT, "packages/design/tokens.css");

const TEXT = 4.5;
const UI = 3;
const INKS = [
	"work",
	"projects",
	"blog",
	"publication",
	"trove",
	"watch",
	"about",
	"pencil",
];

/* [foreground, background, minimum] */
const PAIRS = [
	...["ink", "ink-2", "ink-3"].flatMap((fg) =>
		["paper", "paper-2", "paper-3"].map((bg) => [fg, bg, TEXT])
	),
	...INKS.map((ink) => ["ink", `ink-${ink}`, TEXT]),
	["on-solid", "ink", TEXT],
	["on-plate", "plate", TEXT],
	["on-plate-2", "plate", TEXT],
	["danger", "paper", TEXT],
	["danger", "paper-2", TEXT],
	["focus", "paper", UI],
	["focus", "paper-2", UI],
	/* the ring and errors also land on raised cards, which pitch black
	   paper sets further apart from the page */
	["focus", "paper-3", UI],
	["danger", "paper-3", TEXT],
];

const OKLCH = /oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)/;
const DECLARATION = /--([\w-]+)\s*:\s*([^;]+);/g;

function block(source, selector) {
	const start = source.indexOf(`${selector} {`);
	if (start === -1) {
		throw new Error(`${FILE}: no "${selector}" block`);
	}
	const end = source.indexOf("\n}", start);
	const values = {};
	for (const [, name, value] of source
		.slice(start, end)
		.matchAll(DECLARATION)) {
		values[name] = value.trim();
	}
	return values;
}

/* oklch -> linear srgb, clipped to the gamut the screen can show */
function linearRgb(value) {
	const match = value.match(OKLCH);
	if (!match) {
		return null;
	}
	const l = Number(match[1]) / 100;
	const c = Number(match[2]);
	const h = (Number(match[3]) * Math.PI) / 180;
	const a = c * Math.cos(h);
	const b = c * Math.sin(h);
	const l1 = (l + 0.396_337_777_4 * a + 0.215_803_757_3 * b) ** 3;
	const m1 = (l - 0.105_561_345_8 * a - 0.063_854_172_8 * b) ** 3;
	const s1 = (l - 0.089_484_177_5 * a - 1.291_485_548 * b) ** 3;
	const clip = (x) => Math.min(1, Math.max(0, x));
	return [
		clip(4.076_741_662_1 * l1 - 3.307_711_591_3 * m1 + 0.230_969_929_2 * s1),
		clip(-1.268_438_004_6 * l1 + 2.609_757_401_1 * m1 - 0.341_319_396_5 * s1),
		clip(-0.004_196_086_3 * l1 - 0.703_418_614_7 * m1 + 1.707_614_701 * s1),
	];
}

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function ratio(fg, bg) {
	const a = luminance(fg);
	const b = luminance(bg);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const css = readFileSync(FILE, "utf8");
const light = block(css, ":root");
const themes = { dark: { ...light, ...block(css, ".dark") }, light };

let failures = 0;
let checked = 0;
for (const [theme, tokens] of Object.entries(themes)) {
	for (const [fg, bg, min] of PAIRS) {
		const fgRgb = linearRgb(tokens[fg] ?? "");
		const bgRgb = linearRgb(tokens[bg] ?? "");
		if (!(fgRgb && bgRgb)) {
			console.log(`${theme}  --${fg} on --${bg}  not an oklch token`);
			failures += 1;
			continue;
		}
		checked += 1;
		const value = ratio(fgRgb, bgRgb);
		const ok = value >= min;
		if (!ok) {
			failures += 1;
		}
		const pair = `${ok ? "ok  " : "FAIL"}  ${theme.padEnd(5)}  --${fg} on --${bg}`;
		console.log(`${pair.padEnd(46)}${value.toFixed(2)}:1 (needs ${min})`);
	}
}
console.log(`${checked} pairs checked, ${failures} failing`);
process.exit(failures > 0 ? 1 : 0);
