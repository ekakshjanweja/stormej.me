/* shoots every page of the site at a desktop and a phone width, in light
   and dark, and fails when a page answers wrongly, logs an error or is
   wider than the screen.

   node scripts/capture.ts <round> <out-dir>
   WEB_URL             the running production build (default localhost:3201),
                       served with SHOW_DEV_STATES=1 so /dev/* answers:
                       wrangler dev -c dist/server/wrangler.json \
                         --port 3201 --var SHOW_DEV_STATES:1
   ONLY                a comma list of shot names, to look at a few
   CAPTURE_PLAYWRIGHT  an installed playwright, when the bare name doesn't
                       resolve (it is not a dependency of the site)
   CAPTURE_JOBS        pages open at once (default 8)

   writes <out>/<round>/<name>-<width>-<scheme>.png (the whole page), the
   same cut into screen-high slices in parts/, a contact sheet per page in
   sheets/, and report.json */

import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Browser, BrowserContext, Page } from "playwright";
import sharp from "sharp";

const { chromium }: typeof import("playwright") = await import(
	process.env.CAPTURE_PLAYWRIGHT ?? "playwright"
);

type Scheme = "light" | "dark";

interface Shot {
	/** a console error this page is meant to log, e.g. its own 404: matched
	    against the message and the address it came from */
	expect?: RegExp;
	name: string;
	path: string;
	/** wait for this before shooting: a pdf or a demo that draws late */
	ready?: string;
	/** strip on a desktop runs sideways on purpose: shot screen by screen
	    along the ride, and never held to the width of the window */
	sideways?: true;
	/** the http status the page should answer with, 200 when left out */
	status?: number;
}

const ORIGIN = process.env.WEB_URL ?? "http://localhost:3201";
const WIDTHS = [1440, 390] as const;
const SCHEMES: Scheme[] = ["light", "dark"];
const JOBS = Number(process.env.CAPTURE_JOBS ?? 8);
const PHONE_MAX = 600;
const DESKTOP_HEIGHT = 900;
const PHONE_HEIGHT = 844;
const READY_TIMEOUT_MS = 15_000;
const IDLE_TIMEOUT_MS = 6000;
const SETTLE_MS = 350;
/* strip's reveals run up to 1.5s once a panel arrives */
const PANEL_SETTLE_MS = 1700;
const PART_HEIGHT = 1600;
const SHEET_COLUMN = 520;
const GAP = 16;
const ANY_URL = /.*/;
/* the pdf lives behind the api worker, which a local build doesn't have;
   the public site hands out the same file */
const RESUME_PATH = "/files/resume.pdf";
const RESUME_URL = `https://www.stormej.me${RESUME_PATH}`;
/* a stuck page fails the run instead of holding it open */
const DEADLINE_MS = 240_000;

const page = (name: string, path: string, more: Partial<Shot> = {}): Shot => ({
	name,
	path,
	...more,
});

const SHOTS: Shot[] = [
	page("home-classic", "/?layout=classic"),
	/* no local worker holds the spotify token, so its api answers 503 and
	   strip hides the panel, which is what it is meant to do */
	page("home-strip", "/?layout=strip", {
		expect: /status of 503.*\/api\/spotify/,
		sideways: true,
	}),
	page("work", "/work"),
	page("work-detail", "/work/fpv-labs"),
	page("projects", "/projects"),
	page("project-detail", "/projects/umber"),
	page("blog", "/blog"),
	page("blog-detail", "/blog/mobile-ar-recorder-end-to-end"),
	page("publications", "/publications"),
	page("publication-detail", "/publications/mobileego-anywhere"),
	page("trove", "/trove"),
	page("trove-detail", "/trove/app-bottom-sheet"),
	page("watch", "/watch"),
	page("about", "/about"),
	page("gear", "/gear"),
	page("brand", "/brand"),
	page("resume", "/resume", { ready: '.resume-viewer[data-status="ready"]' }),
	page("privacy", "/privacy"),
	page("terms", "/terms"),
	page("vault", "/vault", { expect: /status of (401|503).*\/admin\/files/ }),
	page("dev-states", "/dev/states"),
	page("dev-sounds", "/dev/sounds"),
	page("not-found", "/this-page-does-not-exist", {
		expect: /status of 404.*\/this-page-does-not-exist/,
		status: 404,
	}),
];

const [round, outDir] = process.argv.slice(2);
if (!(round && outDir)) {
	throw new Error("usage: node scripts/capture.ts <round> <out-dir>");
}
const out = join(outDir, round);

const report = {
	consoleErrors: [] as { error: string; shot: string }[],
	expected: 0,
	overflowing: [] as { by: number; shot: string }[],
	taken: 0,
	wrongStatus: [] as { got: number; shot: string; want: number }[],
};

const resumePdf = fetch(RESUME_URL)
	.then(async (response) =>
		response.ok ? Buffer.from(await response.arrayBuffer()) : null
	)
	.catch(() => null);

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* a production build counts visits and joins the live cursors. a capture
   is not a visitor, so neither leaves this machine */
async function keepPrivate(context: BrowserContext, resume: Buffer | null) {
	await context.route("**/ingest/**", (route) =>
		route.fulfill({ body: "{}", contentType: "application/json", status: 200 })
	);
	await context.routeWebSocket(ANY_URL, () => undefined);
	if (resume) {
		await context.route(`**${RESUME_PATH}`, (route) =>
			route.fulfill({
				body: resume,
				contentType: "application/pdf",
				status: 200,
			})
		);
	}
}

function watchErrors(tab: Page, shot: Shot, id: string) {
	const record = (error: string) => {
		if (!shot.expect?.test(error)) {
			report.consoleErrors.push({ error: error.slice(0, 240), shot: id });
		}
	};
	tab.on("pageerror", (error) => record(error.message));
	tab.on("console", (message) => {
		if (message.type() === "error") {
			record(`${message.text()} ${message.location().url}`);
		}
	});
}

/* every shown picture decoded and set to paint with the frame. a loaded
   image is still decoded off the main thread, so on a busy machine the
   shot could be taken with its box empty. answers with the ones that never
   came */
const paintImages = (tab: Page) =>
	tab.evaluate(async (limit) => {
		const shown = [...document.images].filter((image) =>
			image.checkVisibility()
		);
		const missing = await Promise.all(
			shown.map(async (image) => {
				image.loading = "eager";
				image.decoding = "sync";
				const late = new Promise((resolve) => setTimeout(resolve, limit));
				await Promise.race([image.decode().catch(() => undefined), late]);
				return image.naturalWidth > 0 ? null : image.currentSrc || image.src;
			})
		);
		const posters = [...document.querySelectorAll("video")]
			.map((video) => video.poster)
			.filter(Boolean);
		await Promise.all(
			posters.map((src) => {
				const poster = new Image();
				poster.src = src;
				return poster.decode().catch(() => undefined);
			})
		);
		return missing.filter((src) => src !== null);
	}, IDLE_TIMEOUT_MS);

/* fonts in, lazy images asked for by one walk down the page, then painted */
async function settle(tab: Page, shot: Shot, id: string) {
	if (shot.ready) {
		await tab.waitForSelector(shot.ready, { timeout: READY_TIMEOUT_MS });
	}
	await tab.evaluate(async () => {
		await document.fonts.ready;
		const step = window.innerHeight * 0.8;
		for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
			window.scrollTo({ behavior: "instant", top: y });
			// biome-ignore lint/performance/noAwaitInLoops: one screen at a time, in order
			await new Promise((resolve) => setTimeout(resolve, 50));
		}
		window.scrollTo({ behavior: "instant", top: 0 });
	});
	await tab
		.waitForLoadState("networkidle", { timeout: IDLE_TIMEOUT_MS })
		.catch(() => undefined);
	for (const src of await paintImages(tab)) {
		report.consoleErrors.push({ error: `image not shown: ${src}`, shot: id });
	}
	await pause(SETTLE_MS);
}

/* the site clips sideways overflow (strip on its main), so scrollWidth
   can't see it until the clip is lifted. strip's closed face cards sit past
   the edge on purpose until they open, so they're left out */
const spillOf = (tab: Page, width: number) =>
	tab.evaluate((screen) => {
		const roots = [
			document.documentElement,
			document.body,
			...document.querySelectorAll<HTMLElement>("#strip-main"),
		];
		const closedCards = document.querySelectorAll<HTMLElement>(
			".face-spot:not([data-open]) .face-card"
		);
		for (const card of closedCards) {
			card.style.setProperty("display", "none");
		}
		for (const root of roots) {
			root.style.setProperty("overflow-x", "visible", "important");
		}
		const spill = document.documentElement.scrollWidth - screen;
		for (const root of roots) {
			root.style.removeProperty("overflow-x");
		}
		for (const card of closedCards) {
			card.style.removeProperty("display");
		}
		return spill;
	}, width);

/* strip, one screen at a time: along the pinned ride, then down */
async function shootRide(tab: Page, width: number): Promise<Buffer> {
	const stops = await tab.evaluate(
		([screenWidth, screenHeight]) => {
			const spacer = document.querySelector<HTMLElement>(".pin-spacer");
			const pin = spacer?.firstElementChild as HTMLElement | null;
			const bottom = document.documentElement.scrollHeight - screenHeight;
			const start = spacer
				? spacer.getBoundingClientRect().top + window.scrollY
				: 0;
			const ride = spacer && pin ? spacer.offsetHeight - pin.offsetHeight : 0;
			const found = [0];
			for (let x = 0; x < ride; x += screenWidth) {
				found.push(start + x);
			}
			found.push(start + ride);
			for (let y = start + ride + screenHeight; y < bottom; y += screenHeight) {
				found.push(y);
			}
			found.push(bottom);
			return [...new Set(found.map(Math.round))].sort((a, b) => a - b);
		},
		[width, DESKTOP_HEIGHT] as const
	);
	const frames: Buffer[] = [];
	for (const top of stops) {
		// biome-ignore lint/performance/noAwaitInLoops: the ride is taken in order
		await tab.evaluate((y) => {
			window.scrollTo({ behavior: "instant", top: y });
		}, top);
		await pause(PANEL_SETTLE_MS);
		frames.push(await tab.screenshot());
	}
	return sharp({
		create: {
			background: "#808080",
			channels: 3,
			height: frames.length * (DESKTOP_HEIGHT + GAP) - GAP,
			width,
		},
	})
		.composite(
			frames.map((input, index) => ({
				input,
				left: 0,
				top: index * (DESKTOP_HEIGHT + GAP),
			}))
		)
		.png()
		.toBuffer();
}

async function cut(id: string, image: Buffer) {
	const { height = 0, width = 0 } = await sharp(image).metadata();
	if (height <= PART_HEIGHT) {
		return;
	}
	const count = Math.ceil(height / PART_HEIGHT);
	await Promise.all(
		Array.from({ length: count }, (_, index) => {
			const top = index * PART_HEIGHT;
			return sharp(image)
				.extract({
					height: Math.min(PART_HEIGHT, height - top),
					left: 0,
					top,
					width,
				})
				.toFile(join(out, "parts", `${id}-${index + 1}of${count}.png`));
		})
	);
}

async function shoot(
	browser: Browser,
	shot: Shot,
	width: number,
	scheme: Scheme
) {
	const id = `${shot.name}-${width}-${scheme}`;
	const phone = width < PHONE_MAX;
	const ride = Boolean(shot.sideways) && !phone;
	const context = await browser.newContext({
		colorScheme: scheme,
		hasTouch: phone,
		isMobile: phone,
		/* strip only runs sideways when motion is allowed */
		reducedMotion: ride ? "no-preference" : "reduce",
		viewport: { height: phone ? PHONE_HEIGHT : DESKTOP_HEIGHT, width },
	});
	try {
		await keepPrivate(context, await resumePdf);
		await context.addInitScript((mode) => {
			localStorage.setItem("stormej.theme", mode);
		}, scheme);
		const tab = await context.newPage();
		watchErrors(tab, shot, id);
		const response = await tab.goto(`${ORIGIN}${shot.path}`, {
			timeout: 30_000,
			waitUntil: "load",
		});
		const got = response?.status() ?? 0;
		const want = shot.status ?? 200;
		if (got !== want) {
			report.wrongStatus.push({ got, shot: id, want });
		}
		await settle(tab, shot, id);
		if (!ride) {
			const by = await spillOf(tab, width);
			if (by > 0) {
				report.overflowing.push({ by, shot: id });
			}
		}
		const image = ride
			? await shootRide(tab, width)
			: await tab.screenshot({ fullPage: true });
		await writeFile(join(out, `${id}.png`), image);
		await cut(id, image);
		report.taken += 1;
	} catch (error) {
		report.consoleErrors.push({
			error: `not shot: ${String(error).slice(0, 200)}`,
			shot: id,
		});
	} finally {
		await context.close();
	}
}

/* one image per page: desktop light and dark, then phone light and dark */
async function sheet(name: string) {
	const tiles = await Promise.all(
		WIDTHS.flatMap((width) =>
			SCHEMES.map((scheme) =>
				sharp(join(out, `${name}-${width}-${scheme}.png`))
					.resize({
						width: width < PHONE_MAX ? SHEET_COLUMN / 2 : SHEET_COLUMN,
					})
					.png()
					.toBuffer({ resolveWithObject: true })
			)
		)
	);
	let left = 0;
	const placed = tiles.map(({ data, info }) => {
		const tile = { input: data, left, top: 0 };
		left += info.width + GAP;
		return tile;
	});
	await sharp({
		create: {
			background: "#808080",
			channels: 3,
			height: Math.max(...tiles.map(({ info }) => info.height)),
			width: left - GAP,
		},
	})
		.composite(placed)
		.png()
		.toFile(join(out, "sheets", `${name}.png`));
}

async function main() {
	const only = process.env.ONLY?.split(",");
	const unknown = only?.filter(
		(name) => !SHOTS.some((shot) => shot.name === name)
	);
	if (unknown?.length) {
		throw new Error(`ONLY names no such shot: "${unknown.join('", "')}"`);
	}
	const shots = only ? SHOTS.filter((shot) => only.includes(shot.name)) : SHOTS;
	if (!only) {
		/* a full round never keeps a slice of an earlier one */
		await rm(out, { force: true, recursive: true });
	}
	await mkdir(join(out, "parts"), { recursive: true });
	await mkdir(join(out, "sheets"), { recursive: true });

	const queue = shots.flatMap((shot) =>
		WIDTHS.flatMap((width) =>
			SCHEMES.map((scheme) => ({ scheme, shot, width }))
		)
	);
	report.expected = queue.length;
	const browser = await chromium.launch();
	await Promise.all(
		Array.from({ length: JOBS }, async () => {
			for (let next = queue.shift(); next; next = queue.shift()) {
				// biome-ignore lint/performance/noAwaitInLoops: each worker takes one page at a time
				await shoot(browser, next.shot, next.width, next.scheme);
			}
		})
	);
	await browser.close();
	if (report.taken === report.expected) {
		await Promise.all(shots.map((shot) => sheet(shot.name)));
	}
	await writeFile(join(out, "report.json"), JSON.stringify(report, null, 2));

	const { consoleErrors, expected, overflowing, taken, wrongStatus } = report;
	const lines = [
		...wrongStatus.map(
			({ got, shot, want }) => `status: ${shot} answered ${got}, not ${want}`
		),
		...consoleErrors.map(({ error, shot }) => `error: ${shot}: ${error}`),
		...overflowing.map(({ by, shot }) => `overflow: ${shot} by ${by}px`),
		`${taken} of ${expected} shots, ${wrongStatus.length} wrong status, ${consoleErrors.length} console errors, ${overflowing.length} overflowing`,
	];
	process.stdout.write(`${lines.join("\n")}\n`);
	const clean =
		taken === expected &&
		wrongStatus.length + consoleErrors.length + overflowing.length === 0;
	process.exitCode = clean ? 0 : 1;
}

const deadline = setTimeout(() => {
	process.stderr.write(
		`gave up after ${DEADLINE_MS / 1000}s: ${report.taken} of ${report.expected} shots\n`
	);
	process.exit(1);
}, DEADLINE_MS);
await main();
clearTimeout(deadline);
