/* crawls every link on strip, the lab index, and the main site's header and
   colophon (statement 17), and fails on any that leaves for stormej.me,
   answers 404 or points at an anchor the page doesn't have.

   one origin (dev, with the rewrites in both next configs on):
     ORIGIN=http://127.0.0.1:3210 bun scripts/check-links.ts
   production builds, routed as vercel.json routes them (/experiments/* to
   the lab, everything else to web):
     WEB_URL=http://127.0.0.1:3110 LAB_URL=http://127.0.0.1:3101 bun scripts/check-links.ts
   exits 1 on a failure */

import { chromium } from "@playwright/test";

const { LAB_URL, ORIGIN, WEB_URL } = process.env;
const WEB = WEB_URL ?? ORIGIN;
const LAB = LAB_URL ?? ORIGIN;
if (!(WEB && LAB)) {
	throw new Error("set ORIGIN, or WEB_URL and LAB_URL");
}
/* the origin the pages are read on: links are judged against it */
const HOME = ORIGIN ?? WEB;
const PRODUCTION = /(^|\.)stormej\.me$/;
const LAB_PATH = /^\/experiments\/.+/;

/* where a same-origin path is served: one origin, or the vercel routing */
const served = (path: string) =>
	ORIGIN ? `${ORIGIN}${path}` : `${LAB_PATH.test(path) ? LAB : WEB}${path}`;

const PAGES = [
	{ app: "lab", path: "/experiments/strip?spotify=demo", scope: "a[href]" },
	{ app: "lab", path: "/experiments/lab", scope: "a[href]" },
	{
		app: "web",
		path: "/",
		scope: "header a[href], footer a[href]",
	},
] as const;

const failures: string[] = [];
const checked = new Map<string, number>();

const status = async (path: string) => {
	const known = checked.get(path);
	if (known !== undefined) {
		return known;
	}
	const response = await fetch(served(path), { redirect: "manual" });
	let code = response.status;
	/* a redirect to a same-origin path: follow it the way the router would */
	const location = response.headers.get("location");
	if (code >= 300 && code < 400 && location) {
		const next = new URL(location, HOME);
		if (PRODUCTION.test(next.hostname)) {
			failures.push(`${path} redirects to production: ${location}`);
		} else if (
			next.origin === new URL(HOME).origin ||
			location.startsWith("/")
		) {
			code = await status(`${next.pathname}${next.search}`);
		}
	}
	checked.set(path, code);
	return code;
};

const browser = await chromium.launch();
let links = 0;
for (const page of PAGES) {
	// biome-ignore lint/performance/noAwaitInLoops: one page at a time keeps the servers calm
	const tab = await browser.newPage({ viewport: { height: 900, width: 1440 } });
	await tab.addInitScript(() => {
		try {
			sessionStorage.setItem("strip:preloader-seen", "1");
		} catch {
			/* storage blocked: the page plays its intro */
		}
	});
	const base = page.app === "lab" ? LAB : WEB;
	const url = ORIGIN ? `${ORIGIN}${page.path}` : `${base}${page.path}`;
	await tab.goto(url, { waitUntil: "load" });
	const hrefs = await tab.$$eval(page.scope, (anchors) =>
		anchors.map((a) => ({
			href: a.getAttribute("href") ?? "",
			resolved: (a as HTMLAnchorElement).href,
		}))
	);
	const ids = new Set(
		await tab.$$eval("[id]", (nodes) => nodes.map((node) => node.id))
	);
	for (const { href, resolved } of hrefs) {
		links += 1;
		const target = new URL(resolved);
		if (PRODUCTION.test(target.hostname)) {
			failures.push(`${page.path}: ${href} leaves for production`);
			continue;
		}
		if (href.startsWith("#")) {
			if (href.length > 1 && !ids.has(href.slice(1))) {
				failures.push(`${page.path}: ${href} has no target on the page`);
			}
			continue;
		}
		if (target.origin !== new URL(url).origin) {
			continue; /* github, instagram, the calendar: another site */
		}
		const path = `${target.pathname}${target.search}`;
		// biome-ignore lint/performance/noAwaitInLoops: one fetch at a time, and repeats come from the cache
		const code = await status(path);
		if (code === 404 || code >= 500) {
			failures.push(`${page.path}: ${href} answers ${code}`);
		}
	}
	await tab.close();
}
await browser.close();

for (const failure of failures) {
	console.log(`FAIL  ${failure}`);
}
console.log(
	`${links} links on ${PAGES.length} pages, ${checked.size} same-origin paths fetched, ${failures.length} failing`
);
process.exit(failures.length > 0 ? 1 : 0);
