/* screenshots every top-level route of the site (apps/web and the lab) at a
   phone and a desktop width, in light and dark, and reports what a design
   review needs to compare them: sideways overflow, page errors and the
   header each route renders.

   bun scripts/capture.ts <round> [out-dir]
   WEB_URL (default http://localhost:3010) and LAB_URL (default
   http://localhost:3001) point at running servers of each app.

   writes <out>/<round>/<name>-<width>-<scheme>.png, a contact sheet per
   route in <out>/<round>/sheets/<name>.png, and <out>/<round>/report.json */

import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "@playwright/test";
import sharp from "sharp";

type App = "web" | "lab";
interface Route {
	app: App;
	/* a console error this route is meant to produce, e.g. its own 404 */
	expect?: RegExp;
	name: string;
	path: string;
	/* the http status the page should answer with; 200 unless it's a 404 */
	status?: number;
}
type Scheme = "light" | "dark";

const WEB = process.env.WEB_URL ?? "http://localhost:3010";
const LAB = process.env.LAB_URL ?? "http://localhost:3001";

const ROUTES: Route[] = [
	{ app: "web", name: "home", path: "/" },
	{ app: "web", name: "work", path: "/work" },
	{ app: "web", name: "work-detail", path: "/work/fpv-labs" },
	{ app: "web", name: "projects", path: "/projects" },
	{ app: "web", name: "project-detail", path: "/projects/umber" },
	{ app: "web", name: "blog", path: "/blog" },
	{
		app: "web",
		name: "blog-detail",
		path: "/blog/mobile-ar-recorder-end-to-end",
	},
	{ app: "web", name: "publications", path: "/publications" },
	{
		app: "web",
		name: "publication-detail",
		path: "/publications/mobileego-anywhere",
	},
	{ app: "web", name: "trove", path: "/trove" },
	{ app: "web", name: "trove-detail", path: "/trove/app-bottom-sheet" },
	{ app: "web", name: "watch", path: "/watch" },
	{ app: "web", name: "gear", path: "/gear" },
	{ app: "web", name: "about", path: "/about" },
	{ app: "web", name: "privacy", path: "/privacy" },
	{ app: "web", name: "terms", path: "/terms" },
	{ app: "web", expect: /status of 401/, name: "vault", path: "/vault" },
	{ app: "web", name: "experiments", path: "/experiments" },
	{
		app: "web",
		expect: /status of 404/,
		name: "not-found",
		path: "/this-page-does-not-exist",
		status: 404,
	},
	{ app: "web", name: "dev-states", path: "/dev/states" },
	{ app: "lab", name: "lab", path: "/experiments/lab" },
	{ app: "lab", name: "strip", path: "/experiments/strip?lead=0" },
	{
		app: "lab",
		expect: /status of 404/,
		name: "strip-not-found",
		path: "/experiments/strip/nowhere",
		status: 404,
	},
];

const WIDTHS = [390, 1440] as const;
const SCHEMES: Scheme[] = ["light", "dark"];
const SETTLE_MS = 1200;
const SHEET_COLUMN = 520;

/* fetches the dev servers make to the local worker (spotify, site colours)
   fail when it isn't running; that is expected, not a page error */
const EXPECTED_ERROR = /localhost:8787|ERR_CONNECTION_REFUSED|Failed to fetch/;

interface Shot {
	file: string;
	name: string;
	scheme: Scheme;
	width: number;
}

const round = process.argv[2] ?? "round";
const out = join(process.argv[3] ?? join(tmpdir(), "stormej-shots"), round);

const report = {
	errors: [] as { error: string; shot: string }[],
	header: [] as {
		brand: string | null;
		font: string | null;
		height: number | null;
		shot: string;
	}[],
	overflow: [] as { by: number; shot: string }[],
	shots: [] as Shot[],
	/* a page that answered with the wrong status: a route that 404s by
	   mistake shoots a 404 page, so it fails the run */
	status: [] as { got: number; shot: string; want: number }[],
};

/* the paper's other tints (statement 15): these routes are shot again in
   each, as a visitor who chose it sees them. TINTS=0 skips them */
const TINTED = ["home", "blog-detail", "projects", "strip"];
const TINTS = process.env.TINTS === "0" ? [] : (["neutral", "cool"] as const);
type Tint = (typeof TINTS)[number];

async function prime(page: Page, scheme: Scheme, tint?: Tint) {
	/* skip the first-visit intros and pin the colour scheme and tint, on
	   both apps */
	await page.addInitScript(
		([mode, paper]) => {
			try {
				sessionStorage.setItem("stormej.curtain", "1");
				sessionStorage.setItem("strip:preloader-seen", "1");
				localStorage.setItem("stormej.theme", mode);
				if (paper) {
					localStorage.setItem("stormej.tint", paper);
				}
			} catch {
				/* storage blocked: the page renders its default */
			}
		},
		[scheme, tint ?? ""] as const
	);
}

async function readHeader(page: Page) {
	return await page.evaluate(() => {
		const header =
			document.querySelector("[data-site-header]") ??
			document.querySelector("header") ??
			document.querySelector("nav");
		if (!header) {
			return { brand: null, font: null, height: null };
		}
		const brand =
			header.querySelector("[data-site-brand]") ?? header.querySelector("a");
		return {
			brand: brand?.textContent?.trim().slice(0, 40) ?? null,
			font: getComputedStyle(header).fontFamily.split(",")[0] ?? null,
			height: Math.round(header.getBoundingClientRect().height),
		};
	});
}

async function shoot(
	browser: Browser,
	route: Route,
	width: number,
	scheme: Scheme,
	tint?: Tint
) {
	const base = route.app === "web" ? WEB : LAB;
	const shot = `${route.name}${tint ? `-${tint}` : ""}-${width}-${scheme}`;
	const context = await browser.newContext({
		colorScheme: scheme,
		deviceScaleFactor: 1,
		hasTouch: width < 600,
		isMobile: width < 600,
		reducedMotion: "reduce",
		viewport: { height: width < 600 ? 844 : 900, width },
	});
	const page = await context.newPage();
	await prime(page, scheme, tint);
	page.on("pageerror", (error) => {
		report.errors.push({ error: error.message.slice(0, 200), shot });
	});
	page.on("console", (message) => {
		const text = message.text();
		const expected = EXPECTED_ERROR.test(text) || route.expect?.test(text);
		if (message.type() === "error" && !expected) {
			report.errors.push({ error: text.slice(0, 200), shot });
		}
	});
	try {
		const response = await page.goto(`${base}${route.path}`, {
			timeout: 60_000,
			waitUntil: "load",
		});
		const want = route.status ?? 200;
		const got = response?.status() ?? 0;
		if (got !== want) {
			report.status.push({ got, shot, want });
		}
	} catch (error) {
		report.errors.push({ error: `goto: ${String(error).slice(0, 160)}`, shot });
	}
	/* the next dev badge is the server's, not the site's */
	await page
		.addStyleTag({ content: "nextjs-portal{display:none!important}" })
		.catch(() => undefined);
	await page.waitForTimeout(SETTLE_MS);
	/* walk the page once so lazy images and in-view reveals load before the
	   full-page shot, then come back to the top */
	await page.evaluate(async () => {
		const step = window.innerHeight * 0.8;
		for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
			window.scrollTo(0, y);
			// biome-ignore lint/performance/noAwaitInLoops: one screen at a time, in order
			await new Promise((resolve) => setTimeout(resolve, 120));
		}
		window.scrollTo(0, 0);
	});
	await page.waitForTimeout(SETTLE_MS);

	const spill = await page.evaluate(
		() => document.documentElement.scrollWidth - window.innerWidth
	);
	if (spill > 0) {
		report.overflow.push({ by: spill, shot });
	}
	report.header.push({ shot, ...(await readHeader(page)) });

	const file = join(out, `${shot}.png`);
	/* the whole page: the panel judges everything a visitor can scroll to */
	await page.screenshot({ fullPage: true, path: file });
	report.shots.push({ file, name: route.name, scheme, width });
	await context.close();
}

/* one image per route: desktop light and dark, then phone light and dark */
async function sheet(route: Route) {
	const tiles = await Promise.all(
		WIDTHS.flatMap((width) =>
			SCHEMES.map(async (scheme) => {
				const file = join(out, `${route.name}-${width}-${scheme}.png`);
				const columnWidth = width < 600 ? SHEET_COLUMN / 2 : SHEET_COLUMN;
				const buffer = await sharp(file)
					.resize({ width: columnWidth })
					.png()
					.toBuffer();
				const { height = 0 } = await sharp(buffer).metadata();
				return { buffer, height, width: columnWidth };
			})
		)
	);
	const gap = 16;
	let left = 0;
	const composite = tiles.map((tile) => {
		const placed = { input: tile.buffer, left, top: 0 };
		left += tile.width + gap;
		return placed;
	});
	const height = Math.max(...tiles.map((tile) => tile.height));
	await mkdir(join(out, "sheets"), { recursive: true });
	await sharp({
		create: {
			background: { alpha: 1, b: 128, g: 128, r: 128 },
			channels: 4,
			height,
			width: left - gap,
		},
	})
		.composite(composite)
		.png()
		.toFile(join(out, "sheets", `${route.name}.png`));
}

async function main() {
	await mkdir(out, { recursive: true });
	const only = process.env.ONLY?.split(",");
	const routes = only
		? ROUTES.filter((route) => only.includes(route.name))
		: ROUTES;
	const browser = await chromium.launch();
	/* one route at a time keeps the four contexts per route from crowding
	   the servers */
	for (const route of routes) {
		// biome-ignore lint/performance/noAwaitInLoops: routes run one after another on purpose
		await Promise.all(
			WIDTHS.flatMap((width) =>
				SCHEMES.map((scheme) => shoot(browser, route, width, scheme))
			)
		);
		await sheet(route);
	}
	const tinted = routes.filter((route) => TINTED.includes(route.name));
	for (const tint of TINTS) {
		for (const route of tinted) {
			// biome-ignore lint/performance/noAwaitInLoops: routes run one after another on purpose
			await Promise.all(
				WIDTHS.flatMap((width) =>
					SCHEMES.map((scheme) => shoot(browser, route, width, scheme, tint))
				)
			);
		}
	}
	await browser.close();
	await writeFile(join(out, "report.json"), JSON.stringify(report, null, 2));
	const expected =
		(routes.length +
			TINTS.length *
				routes.filter((route) => TINTED.includes(route.name)).length) *
		WIDTHS.length *
		SCHEMES.length;
	console.log(
		`${report.shots.length} of ${expected} shots, ${report.overflow.length} overflowing, ${report.status.length} wrong status, ${report.errors.length} errors -> ${out}`
	);
	for (const spill of report.overflow) {
		console.log(`overflow: ${spill.shot} by ${spill.by}px`);
	}
	for (const wrong of report.status) {
		console.log(
			`status: ${wrong.shot} answered ${wrong.got}, not ${wrong.want}`
		);
	}
	/* a sideways scroll, a missing shot or a page with the wrong status
	   fails the run */
	if (
		report.overflow.length > 0 ||
		report.status.length > 0 ||
		report.shots.length !== expected
	) {
		process.exitCode = 1;
	}
}

await main();
