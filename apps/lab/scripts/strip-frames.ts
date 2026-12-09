/* strip as a desktop visitor gets it: motion on, so the home runs sideways,
   pinned while the page scrolls. capture.ts shoots with reduced motion,
   which stacks the strip, so the sideways version needs its own frames.
   one viewport frame per screen of scroll, light and dark.

   bun scripts/strip-frames.ts <round> [out-dir]
   LAB_URL (default http://localhost:3001) points at a running lab.

   writes <out>/<round>/strip-frames/<scheme>-<nn>.png and prints how many
   frames it took and how many page errors it saw */

import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const LAB = process.env.LAB_URL ?? "http://localhost:3001";
const SCHEMES = ["light", "dark"] as const;
const WIDTH = 1440;
const HEIGHT = 900;
const SETTLE_MS = 1500;
const FRAME_MS = 1100;
const MAX_FRAMES = 24;
/* fetches to a worker that isn't running are the dev server's, not the page's */
const EXPECTED_ERROR = /localhost:8787|ERR_CONNECTION_REFUSED|Failed to fetch/;

const round = process.argv[2] ?? "round";
const out = join(
	process.argv[3] ?? join(tmpdir(), "stormej-shots"),
	round,
	"strip-frames"
);

async function main() {
	await mkdir(out, { recursive: true });
	const browser = await chromium.launch();
	let frames = 0;
	let errors = 0;
	for (const scheme of SCHEMES) {
		// biome-ignore lint/performance/noAwaitInLoops: one scheme at a time
		const context = await browser.newContext({
			colorScheme: scheme,
			deviceScaleFactor: 1,
			viewport: { height: HEIGHT, width: WIDTH },
		});
		const page = await context.newPage();
		await page.addInitScript((mode) => {
			try {
				sessionStorage.setItem("stormej.curtain", "1");
				sessionStorage.setItem("strip:preloader-seen", "1");
				localStorage.setItem("stormej.theme", mode);
			} catch {
				/* storage blocked: the page renders its default */
			}
		}, scheme);
		page.on("pageerror", () => {
			errors += 1;
		});
		page.on("console", (message) => {
			if (message.type() === "error" && !EXPECTED_ERROR.test(message.text())) {
				errors += 1;
			}
		});
		await page.goto(`${LAB}/strip?lead=0`, {
			timeout: 60_000,
			waitUntil: "load",
		});
		await page
			.addStyleTag({ content: "nextjs-portal{display:none!important}" })
			.catch(() => undefined);
		await page.waitForTimeout(SETTLE_MS);
		const total = await page.evaluate(
			() => document.documentElement.scrollHeight
		);
		const steps = Math.min(MAX_FRAMES, Math.ceil(total / HEIGHT));
		for (let index = 0; index < steps; index += 1) {
			// biome-ignore lint/performance/noAwaitInLoops: one frame at a time, in scroll order
			await page.evaluate((y) => window.scrollTo(0, y), index * HEIGHT);
			await page.waitForTimeout(FRAME_MS);
			await page.screenshot({
				path: join(out, `${scheme}-${String(index).padStart(2, "0")}.png`),
			});
			frames += 1;
		}
		await context.close();
	}
	await browser.close();
	console.log(`${frames} strip frames, ${errors} errors -> ${out}`);
	if (frames === 0 || errors > 0) {
		process.exitCode = 1;
	}
}

await main();
