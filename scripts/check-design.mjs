#!/usr/bin/env node
/* fails when a changed file sets a style value the design tokens should own:
   a literal colour, a font family, a font size that isn't a --text-* token,
   a tailwind arbitrary pixel size, a raw tailwind palette colour or a px or rem
   spacing literal. packages/design/tokens.css is the one place those live.

   it also keeps the highlighter language clean: no face, colour or class
   from the old look, no area ink used as a text colour (inks are strokes
   behind ink text, see tokens.css), and no marker stroke on text that can
   wrap: a css rule that lays one (a marker band: skip-ink: none, a
   background band a third of an em tall, or an inset ink box-shadow in em)
   must also say white-space: nowrap, so the
   marker only ever sits on a word or a few (ekaksh: "try not to highlight
   long lines of text").

   node scripts/check-design.mjs [base]       files changed since base
   node scripts/check-design.mjs --all        every scanned file

   scripts/check-design.allow lists files that may hold literals, one per
   line as `<glob>  # reason`, or `<glob> [rule, rule]  # reason` to excuse
   only the named rules there. no deps, node 22. */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = execFileSync("git", ["rev-parse", "--show-toplevel"], {
	encoding: "utf8",
}).trim();
const TOKENS = "packages/design/tokens.css";
const SCANNED = /^(apps\/(web|lab)|packages\/design)\/.*\.(css|tsx|ts|jsx)$/;
const IGNORED = /(^|\/)(archive|node_modules|\.next|scripts|tests|public)\//;

const RULES = [
	{
		name: "old face",
		test: /\b(?:Geist|Instrument[ _]Serif|EB[ _]Garamond|Handjet|Space[ _]Mono|Inter[ _]Tight|Anton)\b|--font-(?:geist|instrument-serif|garamond|handjet|space-mono|inter-tight|anton)\b/,
	},
	{
		name: "old look",
		test: /#(?:3d6a4c|8fc09d|f5f6f2|111311|1a1d1a|e7ebe6)\b|--(?:text-)?highlight\b|\b(?:section-label|meta-tag|hero-lede|display-accent|hover-dim|prose-fuma|story-flow|showcase-card|logo-reveal|link-underline(?:-hover)?)\b/,
	},
	{
		name: "ink as text colour",
		test: /(?<![\w-])color\s*:\s*var\(--(?:c|ink-(?:work|projects|blog|publication|trove|watch|about|pencil))\)|text-\(--(?:c|ink-(?:work|projects|blog|publication|trove|watch|about|pencil))\)/,
	},
	{
		name: "colour literal",
		test: /#[0-9a-fA-F]{3,8}\b(?![\w-])|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(\s*[\d.]|(?:color|background(?:-color)?|fill|stroke|border(?:-[a-z]+)?-color)\s*:\s*(?:white|black)\b/,
	},
	{
		name: "font-family literal",
		test: /font-family\s*:(?!\s*(?:var\(|inherit|unset|initial))|fontFamily\s*:\s*["'`](?!var\()/,
	},
	{
		name: "font-size off the scale",
		test: /font-size\s*:(?!\s*(?:var\(--text-|inherit|unset|initial|1em|100%))|fontSize\s*:\s*(?:\d|["'`](?!var\(--text-))/,
	},
	{ name: "arbitrary text size", test: /\btext-\[\d[\d.]*(px|rem|em)\]/ },
	{
		name: "raw palette colour",
		test: /\b(?:bg|text|border|from|to|via|fill|stroke|ring|outline|decoration|shadow|accent|caret|divide)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/,
	},
	{
		name: "spacing literal (px or rem)",
		test: /(?<![\w-])(?:margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?\s*:\s*[^;]*?(?:\b(?:[2-9]|\d{2,})px|(?<![\w.-])\d*\.?\d+rem\b)/,
	},
];

const REGEX_SPECIAL = /[.+^${}()|[\]\\]/g;
const GLOBSTAR = /\*\*\/?/g;
const STAR = /\*/g;
const GLOBSTAR_MARK = /@@/g;
const REASON = /\s+#\s*/;
const SCOPED = /^(\S+)\s+\[([^\]]+)\]$/;
const IGNORE = /check-design-ignore:\s*\S/;

function globToRegExp(glob) {
	const source = glob
		.replace(REGEX_SPECIAL, "\\$&")
		.replace(GLOBSTAR, "@@")
		.replace(STAR, "[^/]*")
		.replace(GLOBSTAR_MARK, ".*");
	return new RegExp(`^${source}$`);
}

function allowlist() {
	const file = join(ROOT, "scripts/check-design.allow");
	if (!existsSync(file)) {
		return [];
	}
	return readFileSync(file, "utf8")
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => line && !line.startsWith("#"))
		.map((line) => {
			const [entry, reason] = line.split(REASON);
			if (!reason) {
				throw new Error(`check-design.allow: "${entry}" has no reason`);
			}
			const scoped = entry.trim().match(SCOPED);
			const glob = scoped ? scoped[1] : entry.trim();
			const rules = scoped
				? scoped[2].split(",").map((rule) => rule.trim())
				: null;
			return { pattern: globToRegExp(glob), rules };
		});
}

/* the rules a file is held to: all of them, minus any its allow line names */
function rulesFor(path, allowedFiles) {
	let rules = RULES;
	for (const entry of allowedFiles) {
		if (!entry.pattern.test(path)) {
			continue;
		}
		if (!entry.rules) {
			return [];
		}
		rules = rules.filter((rule) => !entry.rules.includes(rule.name));
	}
	return rules;
}

function files(options) {
	if (options.includes("--all")) {
		return execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" })
			.split("\n")
			.filter(Boolean);
	}
	const base = options[0] ?? "main";
	const changed = execFileSync(
		"git",
		["diff", "--name-only", "--diff-filter=ACMR", base],
		{ cwd: ROOT, encoding: "utf8" }
	);
	const untracked = execFileSync(
		"git",
		["ls-files", "--others", "--exclude-standard"],
		{ cwd: ROOT, encoding: "utf8" }
	);
	return [...new Set(`${changed}\n${untracked}`.split("\n").filter(Boolean))];
}

/* drop comments so prose about a colour isn't a colour */
function strip(text, path) {
	const noBlock = text.replace(/\/\*[\s\S]*?\*\//g, (match) =>
		match.replace(/[^\n]/g, " ")
	);
	if (path.endsWith(".css")) {
		return noBlock;
	}
	return noBlock.replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

/* a marker stroke and no nowrap in the same css rule. blocks are matched
   innermost-first, so a rule inside @media is read on its own */
const STROKE =
	/text-decoration-skip-ink:\s*none|box-shadow:\s*inset\s+0\s+-[\d.]+em|background-size:\s*[1-9][\d.]*%\s+0\.[2-9]\d*em/;
const NOWRAP = /white-space:\s*nowrap/;
const BLOCK = /([^{}]*)\{([^{}]*)\}/g;
function strokesThatWrap(css) {
	const found = [];
	for (const match of css.matchAll(BLOCK)) {
		const [, selector, body] = match;
		if (STROKE.test(body) && !NOWRAP.test(body)) {
			const line = css
				.slice(0, match.index + selector.length)
				.split("\n").length;
			found.push({ line, selector: selector.trim().replace(/\s+/g, " ") });
		}
	}
	return found;
}

const args = process.argv.slice(2);
const allowed = allowlist();
const problems = [];
let scanned = 0;

for (const path of files(args)) {
	if (
		path === TOKENS ||
		!SCANNED.test(path) ||
		IGNORED.test(path) ||
		!existsSync(join(ROOT, path))
	) {
		continue;
	}
	const rules = rulesFor(path, allowed);
	if (rules.length === 0) {
		continue;
	}
	scanned += 1;
	const text = readFileSync(join(ROOT, path), "utf8");
	const raw = text.split("\n");
	const stripped = strip(text, path);
	const lines = stripped.split("\n");
	if (path.endsWith(".css")) {
		for (const { line, selector } of strokesThatWrap(stripped)) {
			problems.push(
				`${path}:${line}  marker on text that can wrap  ${selector.slice(0, 100)}`
			);
		}
	}
	lines.forEach((line, index) => {
		/* a same-line `check-design-ignore: <reason>` excuses one line */
		if (IGNORE.test(raw[index] ?? "")) {
			return;
		}
		for (const rule of rules) {
			const match = line.match(rule.test);
			if (match) {
				problems.push(
					`${path}:${index + 1}  ${rule.name}  ${line.trim().slice(0, 100)}`
				);
			}
		}
	});
}

for (const problem of problems) {
	console.log(problem);
}
console.log(`${scanned} files scanned, ${problems.length} problems`);
process.exit(problems.length > 0 ? 1 : 0);
