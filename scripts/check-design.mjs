#!/usr/bin/env node
/* fails when a changed file sets a style value the design tokens should own:
   a literal colour, a font family, a font size that isn't a --text-* token,
   a tailwind arbitrary pixel size, a raw tailwind palette colour or a px or rem
   spacing literal. packages/design/tokens.css is the one place those live.

   node scripts/check-design.mjs [base]       files changed since base
   node scripts/check-design.mjs --all        every scanned file

   scripts/check-design.allow lists files that may hold literals, one per
   line as `<glob>  # reason`. no deps, node 22. */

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
			const [glob, reason] = line.split(REASON);
			if (!reason) {
				throw new Error(`check-design.allow: "${glob}" has no reason`);
			}
			return globToRegExp(glob.trim());
		});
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

const args = process.argv.slice(2);
const allowed = allowlist();
const problems = [];
let scanned = 0;

for (const path of files(args)) {
	if (
		path === TOKENS ||
		!SCANNED.test(path) ||
		IGNORED.test(path) ||
		allowed.some((pattern) => pattern.test(path)) ||
		!existsSync(join(ROOT, path))
	) {
		continue;
	}
	scanned += 1;
	const text = readFileSync(join(ROOT, path), "utf8");
	const raw = text.split("\n");
	const lines = strip(text, path).split("\n");
	lines.forEach((line, index) => {
		/* a same-line `check-design-ignore: <reason>` excuses one line */
		if (IGNORE.test(raw[index] ?? "")) {
			return;
		}
		for (const rule of RULES) {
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
