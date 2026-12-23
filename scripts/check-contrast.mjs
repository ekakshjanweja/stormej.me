#!/usr/bin/env node
/* checks wcag contrast for every pair the site puts on screen, in each of
   the three tints (warm, neutral, cool) in light and dark, straight from
   packages/design/tokens.css. text needs 4.5:1; the focus ring and the
   ink line that marks the current page need 3:1. the five tab colours and
   the pencil chip carry --on-mark text in both themes, so it has to read
   on every one of them.

   node scripts/check-contrast.mjs [tokens.css]
   no deps, node 22. exits 1 when any pair falls short. */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
const FILE = process.argv[2] ?? join(ROOT, "packages/design/tokens.css");

const TEXT = 4.5;
const UI = 3;
const MARKS = [
	"work",
	"projects",
	"blog",
	"trove",
	"about",
	"publication",
	"watch",
	"pencil",
];
const PAPERS = ["paper", "paper-2", "paper-3", "mat"];

/* [foreground, background, minimum] */
const PAIRS = [
	...["ink", "ink-2", "ink-3", "danger"].flatMap((fg) =>
		PAPERS.map((bg) => [fg, bg, TEXT])
	),
	...MARKS.map((mark) => ["on-mark", `ink-${mark}`, TEXT]),
	["on-solid", "ink", TEXT],
	["on-plate", "plate", TEXT],
	["on-plate-2", "plate", TEXT],
	...PAPERS.map((bg) => ["focus", bg, UI]),
	/* the ink line under the current nav chip */
	...PAPERS.map((bg) => ["ink", bg, UI]),
];

const TINTS = ["warm", "neutral", "cool"];

const HEX = /^#([0-9a-f]{6})$/i;
const OKLCH = /^oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)$/;
const VAR = /^var\(--([\w-]+)\)$/;
const RULE = /([^{}]+)\{([^{}]*)\}/g;
const DECLARATION = /--([\w-]+)\s*:\s*([^;]+);/g;
const COMMENTS = /\/\*[\s\S]*?\*\//g;
const SPACES = /\s+/g;

const clip = (x) => Math.min(1, Math.max(0, x));
const toLinear = (c) =>
	c <= 0.040_45 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

/* a token's value -> linear srgb, or null when it isn't a colour */
function linearRgb(value) {
	const hex = value.match(HEX);
	if (hex) {
		return [0, 2, 4].map((at) =>
			toLinear(Number.parseInt(hex[1].slice(at, at + 2), 16) / 255)
		);
	}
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

/* every rule's custom properties, keyed by its selector, whitespace folded */
function rules(css) {
	const found = new Map();
	for (const [, selector, body] of css.replace(COMMENTS, "").matchAll(RULE)) {
		const values = {};
		for (const [, name, value] of body.matchAll(DECLARATION)) {
			values[name] = value.trim();
		}
		found.set(selector.replace(SPACES, " ").trim(), values);
	}
	return found;
}

function block(found, selector) {
	const values = found.get(selector);
	if (!values) {
		throw new Error(`${FILE}: no rule for "${selector}"`);
	}
	return values;
}

/* var(--x) chains resolve inside one theme, as the browser does on :root */
function resolve(tokens, name, seen = new Set()) {
	const value = tokens[name];
	const ref = value?.match(VAR);
	if (!ref || seen.has(name)) {
		return value;
	}
	seen.add(name);
	return resolve(tokens, ref[1], seen);
}

const all = rules(readFileSync(FILE, "utf8"));
const base = block(all, ':root, :root[data-tint="warm"]:not(.dark)');
const dark = block(all, '.dark, :root.dark[data-tint="warm"]');
const themes = {};
for (const tint of TINTS) {
	const light =
		tint === "warm" ? {} : block(all, `:root[data-tint="${tint}"]:not(.dark)`);
	const darkTint =
		tint === "warm" ? {} : block(all, `:root.dark[data-tint="${tint}"]`);
	themes[`${tint} light`] = { ...base, ...light };
	themes[`${tint} dark`] = { ...base, ...dark, ...darkTint };
}

let failures = 0;
let checked = 0;
for (const [theme, tokens] of Object.entries(themes)) {
	for (const [fg, bg, min] of PAIRS) {
		const fgRgb = linearRgb(resolve(tokens, fg) ?? "");
		const bgRgb = linearRgb(resolve(tokens, bg) ?? "");
		if (!(fgRgb && bgRgb)) {
			console.log(`FAIL  ${theme}  --${fg} on --${bg}  not a colour token`);
			failures += 1;
			continue;
		}
		checked += 1;
		const value = ratio(fgRgb, bgRgb);
		const ok = value >= min;
		if (!ok) {
			failures += 1;
		}
		const pair = `${ok ? "ok  " : "FAIL"}  ${theme.padEnd(13)}  --${fg} on --${bg}`;
		console.log(`${pair.padEnd(56)}${value.toFixed(2)}:1 (needs ${min})`);
	}
}

console.log(`${checked} pairs checked, ${failures} failing`);
process.exit(failures > 0 ? 1 : 0);
