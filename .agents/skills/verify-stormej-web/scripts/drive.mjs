/** biome-ignore-all lint/performance/noAwaitInLoops: a visitor does one thing after another */
/** drives the built site the way a visitor does and prints pass or fail
    for each behaviour. exit 1 when any fails.

    node .agents/skills/verify-stormej-web/scripts/drive.mjs [shots-dir]
    WEB_URL  the running build, default http://localhost:3201
    ONLY     a comma list of parts of check names, to run a few */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const ORIGIN = process.env.WEB_URL ?? "http://localhost:3201";
const [, , SHOTS] = process.argv;
const RESUME = "https://www.stormej.me/files/resume.pdf";
const ANY_URL = /.*/;
const PRINTED_TAG = /<\/?[a-z][^>]*>/i;
const DESKTOP = { height: 900, width: 1440 };
const PHONE = { height: 844, width: 390 };
const PHONE_TOUCH = { hasTouch: true, isMobile: true, viewport: PHONE };
const results = [];

const browser = await chromium.launch();

/** strip with one of its panels in front, once it has settled */
async function toStripPanel(page, selector) {
	await page.locator(".face-button").first().waitFor();
	await page.waitForTimeout(600);
	await page.evaluate((name) => {
		const panel = document.querySelector(name);
		const sideways = document.querySelector(".pin-spacer");
		window.scrollTo({
			behavior: "instant",
			top: sideways
				? panel.offsetLeft
				: panel.getBoundingClientRect().top + window.scrollY,
		});
	}, selector);
	await page.waitForTimeout(1800);
}

async function open(path, { layout = "classic", ...options } = {}) {
	const context = await browser.newContext({ viewport: DESKTOP, ...options });
	await context.route("**/ingest/**", (route) =>
		route.fulfill({ body: "{}", status: 200 })
	);
	await context.routeWebSocket(ANY_URL, () => undefined);
	const page = await context.newPage();
	await page.goto(`${ORIGIN}/?layout=${layout}`);
	if (path !== "/") {
		await page.goto(ORIGIN + path);
	}
	/* strip's film streams for as long as it plays, so idle may never come */
	await page
		.waitForLoadState("networkidle", { timeout: 2500 })
		.catch(() => undefined);
	return { context, page };
}

async function shot(page, name) {
	if (SHOTS) {
		await mkdir(SHOTS, { recursive: true });
		await page.screenshot({ path: join(SHOTS, `${name}.png`) });
	}
}

/** runs one behaviour in its own browser context */
async function check(name, path, options, run) {
	let context;
	try {
		const opened = await open(path, options);
		({ context } = opened);
		const detail = await run(opened.page);
		results.push({ detail, name, ok: true });
	} catch (error) {
		results.push({
			detail: String(error.message).split("\n")[0],
			name,
			ok: false,
		});
	} finally {
		await context?.close().catch(() => undefined);
	}
}

function must(value, message) {
	if (!value) {
		throw new Error(message);
	}
}

/** in the page, before its scripts: every voice the site starts, by the
    pitch it starts on (noise is "noise"), and every audio context made */
function recordVoices() {
	window.voices = [];
	window.contexts = 0;
	const Context = window.AudioContext;
	window.AudioContext = class extends Context {
		constructor(options) {
			super(options);
			window.contexts += 1;
		}
	};
	const ramp = AudioParam.prototype.setValueAtTime;
	AudioParam.prototype.setValueAtTime = function set(value, at) {
		this.first ??= value;
		return ramp.call(this, value, at);
	};
	const { start: startTone } = OscillatorNode.prototype;
	OscillatorNode.prototype.start = function start(...at) {
		window.voices.push(Math.round(this.frequency.first));
		return startTone.apply(this, at);
	};
	const { start: startNoise } = AudioBufferSourceNode.prototype;
	AudioBufferSourceNode.prototype.start = function start(...at) {
		window.voices.push("noise");
		return startNoise.apply(this, at);
	};
}

/** the voices one action starts, as a string */
async function heard(page, act) {
	await page.waitForTimeout(150);
	await page.evaluate(() => {
		window.voices = [];
	});
	await act();
	await page.waitForTimeout(150);
	return page.evaluate(() => window.voices.join(" "));
}

/** a page with its voices recorded; the pointer starts on nothing */
async function listening(page, path = "/") {
	await page.addInitScript(recordVoices);
	await page.goto(ORIGIN + path);
	await page
		.waitForLoadState("networkidle", { timeout: 2500 })
		.catch(() => undefined);
	await page.mouse.move(2, 500);
}

const isDark = (page) =>
	page.evaluate(() => document.documentElement.classList.contains("dark"));

/** in the page: the blocks of each chapter, of each story and of the foot.
    no two of one parent may share any ground, and a title comes first */
function overlaps() {
	const share = (a, b) =>
		Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
		Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
	const boxesOf = (parent) =>
		[...parent.children]
			.filter((child) => child.checkVisibility())
			.map((child) => ({
				box: child.getBoundingClientRect(),
				name: child.className || child.tagName,
			}));
	const parents = [
		...document.querySelectorAll(".chapter, .case-story, .spread, .colophon"),
	];
	const pairs = parents.flatMap((parent) => {
		const boxes = boxesOf(parent);
		return boxes.flatMap((first, index) =>
			boxes.slice(index + 1).map((second) => [first, second])
		);
	});
	const upside = [...document.querySelectorAll(".chapter-head")].filter(
		(head) => {
			const body = head.parentElement.querySelector(":scope > .chapter-body");
			return (
				body &&
				head.getBoundingClientRect().top >
					body.getBoundingClientRect().bottom - 2
			);
		}
	);
	return {
		compared: pairs.length,
		hits: [
			...pairs
				.filter(([first, second]) => share(first.box, second.box))
				.map(([first, second]) => `${first.name} and ${second.name}`),
			...upside.map(() => "a title under its own text"),
		],
	};
}

const checks = [
	[
		"layout switches to strip and back",
		"/",
		{},
		async (page) => {
			await page.click('[title="switch to the sideways layout"]');
			await page.waitForSelector(".hr");
			await page.click('[title="switch to the stacked layout"]');
			await page.waitForSelector(".roll");
			return "classic, strip, classic";
		},
	],
	[
		"theme persists, dark is pitch black",
		"/work",
		{ colorScheme: "light" },
		async (page) => {
			await page.click(".theme-btn");
			await page.waitForFunction(() =>
				document.documentElement.classList.contains("dark")
			);
			await page.reload();
			must(await isDark(page), "light again after a reload");
			const paper = await page.evaluate(
				() => getComputedStyle(document.body).backgroundColor
			);
			must(paper === "rgb(0, 0, 0)", `paper is ${paper}`);
			return paper;
		},
	],
	[
		"three tints switch and persist",
		"/",
		{},
		async (page) => {
			const papers = new Set();
			for (const tint of ["neutral", "warm", "cool"]) {
				await page.selectOption(".tint-select", tint);
				papers.add(
					await page.evaluate(
						() => getComputedStyle(document.body).backgroundColor
					)
				);
			}
			must(papers.size === 3, `${papers.size} papers for 3 tints`);
			await page.reload();
			const saved = await page.evaluate(
				() => document.documentElement.dataset.tint
			);
			must(saved === "cool", `after a reload it is ${saved}`);
			return [...papers].join(" ");
		},
	],
	[
		"search finds, and says when it finds nothing",
		"/",
		{},
		async (page) => {
			await page.keyboard.press("s");
			const input = page.locator('input[aria-label="search"]');
			await input.fill("umber");
			await page.waitForTimeout(900);
			const found = await page.locator('[aria-label="results"] a').count();
			must(found > 0, "no result for umber");
			await shot(page, "search-results");
			await input.fill("zzqxv");
			await page.waitForTimeout(900);
			await shot(page, "search-nothing");
			const none = await page.locator("dialog[open]").innerText();
			must(none.includes("zzqxv") || none.includes("nothing"), none);
			return `${found} results for umber`;
		},
	],
	...["/blog", "/work"].map((path) => [
		`search results read as text with the match marked, ${path}`,
		path,
		{},
		async (page) => {
			await page.keyboard.press("s");
			const input = page.locator('input[aria-label="search"]');
			const list = page.locator('[aria-label="results"]');
			for (const query of ["upload", "flutter", "dark", "portfolio", "sync"]) {
				await input.fill(query);
				/* the last answer stays up until the next one comes: this waits for
				   the one that was asked for, however busy the machine is */
				await page
					.waitForFunction(
						(word) =>
							document
								.querySelector('[aria-label="results"] mark')
								?.textContent.toLowerCase() === word,
						query,
						{ timeout: 8000 }
					)
					.catch(() => undefined);
				const text = await list.innerText();
				must(
					!PRINTED_TAG.test(text),
					`${query} prints a tag: ${text.match(PRINTED_TAG)?.[0]}`
				);
				const marked = await list.locator("mark").allInnerTexts();
				must(
					marked.every((word) => word.toLowerCase() === query),
					`${query} marks ${marked.join(", ")}`
				);
			}
			await input.fill("upload");
			await list
				.locator(".finder-title", { hasText: "large" })
				.first()
				.waitFor({ timeout: 8000 });
			const titles = await list.locator(".finder-title").allInnerTexts();
			const wanted =
				"large uploads in flutter are a state problem, not a network problem";
			must(titles.includes(wanted), titles.join(" / "));
			const all = await list.innerText();
			must(!all.includes("upload s"), "a word is split where it was marked");
			return "5 searches";
		},
	]),
	...["/", "/work"].map((path) => [
		`work rows show images on hover, ${path}`,
		path,
		{},
		async (page) => {
			const row = page.locator(".roll-row, .axis-role").nth(1);
			const preview = row.locator(".row-preview");
			must(!(await preview.isVisible()), "shown before the hover");
			await row.hover();
			await page.waitForTimeout(500);
			must(await preview.isVisible(), "not shown on hover");
			return "hidden, then shown";
		},
	]),
	...[
		["/", 1440],
		["/work", 1440],
		["/", 1120],
		["/work", 1120],
		["/", 1024],
		["/work", 1024],
	].map(([path, width]) => [
		`work rows are a name, a role and dates, their pictures clear, ${path} at ${width}`,
		path,
		{ viewport: { height: 900, width } },
		async (page) => {
			const rows = page.locator(".roll-row, .axis-role");
			const count = await rows.count();
			for (let index = 0; index < count; index += 1) {
				const row = rows.nth(index);
				await row.evaluate((item) =>
					item.scrollIntoView({ behavior: "instant", block: "center" })
				);
				await row.hover({ position: { x: 20, y: 20 } });
				await page.waitForTimeout(350);
				const { height, long, over } = await row.evaluate((item) => {
					const words = [
						...document.querySelectorAll(
							".roll-name .ln, .roll-meta > *, .axis-name .ln, .axis-meta, .axis-when"
						),
					].filter((word) => word.offsetWidth > 0);
					const said = item.textContent.trim();
					const shown = [...item.querySelectorAll(".row-preview img")]
						.map((picture) => picture.getBoundingClientRect())
						.filter((box) => box.width > 0);
					const hit = words.find((word) => {
						const range = document.createRange();
						range.selectNodeContents(word);
						const text = range.getBoundingClientRect();
						return shown.some(
							(box) =>
								box.left < text.right &&
								text.left < box.right &&
								box.top < text.bottom &&
								text.top < box.bottom
						);
					});
					return {
						height: item.offsetHeight,
						long: said.length > 90 ? said : "",
						over: hit?.textContent,
					};
				});
				must(!long, `a row tells its story: ${long.slice(0, 90)}`);
				must(!over, `a picture lies on "${over}"`);
				must(height <= 150, `a row is ${height}px high`);
			}
			return `${count} rows`;
		},
	]),
	...["classic", "strip"].map((layout) => [
		`github year and streaks, ${layout}`,
		"/",
		{ layout, reducedMotion: "reduce" },
		async (page) => {
			const graph = page.locator(".year");
			must((await graph.count()) === 1, `${await graph.count()} graphs`);
			const before = await graph.locator(".year-figure").innerText();
			const streak = await graph.locator(".year-streak").innerText();
			must(streak.includes("🔥") && streak.includes("🏆"), streak);
			await graph
				.locator('.year-pick button[aria-label^="show"]')
				.first()
				.click();
			await page.waitForTimeout(700);
			const after = await graph.locator(".year-figure").innerText();
			must(before !== after, "the year did not change");
			return `${before} -> ${after}`.replaceAll("\n", " ");
		},
	]),
	[
		"the standard layout answers presses and pointing with sound, once each",
		"/",
		{ reducedMotion: "reduce" },
		async (page) => {
			await listening(page);
			const sound = page.locator('button[aria-label="sound"]');
			const on = await heard(page, () => sound.click());
			must(on === "523 1047 784 1568", `turning it on: ${on}`);

			const notes = [];
			for (const tab of await page.locator(".navlinks a").all()) {
				notes.push(await heard(page, () => tab.hover()));
			}
			must(
				notes.length === 5 && !notes.includes("") && new Set(notes).size === 5,
				`the tabs: ${notes.join(", ")}`
			);

			const theme = await heard(page, () => page.keyboard.press("t"));
			must(theme.split(" ").length === 3, `the theme key: ${theme}`);
			await page.locator(".theme-btn").hover();
			const button = await heard(page, () =>
				page.locator(".theme-btn").click()
			);
			must(button.split(" ").length === 3, `the theme button: ${button}`);

			await page.locator(".search-btn").hover();
			const said = {
				open: await heard(page, () => page.locator(".search-btn").click()),
				type: await heard(page, () => page.keyboard.type("u")),
			};
			await page.waitForTimeout(900);
			said.move = await heard(page, () => page.keyboard.press("ArrowDown"));
			said.close = await heard(page, () => page.keyboard.press("Escape"));
			said.keys = await heard(page, () => page.keyboard.press("?"));
			said.keysClose = await heard(page, () => page.keyboard.press("Escape"));
			const older = page
				.locator('.year-pick button[aria-label^="show"]')
				.first();
			await older.hover();
			said.older = await heard(page, () => older.click());
			said.row = await heard(page, () =>
				page.locator(".roll-row").first().hover()
			);
			said.go = await heard(page, () =>
				page.locator(".roll-row").first().click()
			);
			const expected = {
				close: "noise 400",
				go: "noise noise 240",
				keys: "noise 270",
				keysClose: "noise 400",
				move: "noise",
				older: "587 440",
				open: "noise 270",
				row: "noise 330",
				type: "noise 190",
			};
			for (const [name, voices] of Object.entries(expected)) {
				must(
					said[name] === voices,
					`${name}: "${said[name]}", not "${voices}"`
				);
			}
			await page.mouse.move(2, 500);
			await sound.hover();
			const off = await heard(page, () => sound.click());
			must(off === "784 1568 523 1047", `turning it off: ${off}`);
			const after = await heard(page, () => page.keyboard.press("t"));
			must(after === "", `still sounding once off: ${after}`);
			return `${Object.keys(expected).length + 5} actions, ${notes.length} notes`;
		},
	],
	[
		"with sound off the standard layout makes no audio at all",
		"/",
		{ reducedMotion: "reduce" },
		async (page) => {
			await listening(page);
			await page.locator(".navlinks a").first().hover();
			await page.keyboard.press("t");
			await page.locator(".search-btn").click();
			await page.keyboard.type("u");
			await page.keyboard.press("Escape");
			await page.locator(".roll-row").first().click();
			await page.waitForTimeout(400);
			const made = await page.evaluate(() => [
				window.contexts,
				window.voices.length,
			]);
			must(made.join() === "0,0", `contexts and voices: ${made.join()}`);
			return "no context, no voice";
		},
	],
	[
		"scrolling under a still pointer makes no sound",
		"/",
		{},
		async (page) => {
			await listening(page);
			await page.click('button[aria-label="sound"]');
			await page.mouse.move(500, 450);
			const passed = await heard(page, async () => {
				for (let step = 0; step < 16; step += 1) {
					await page.mouse.wheel(0, 120);
					await page.waitForTimeout(100);
				}
			});
			const over = await page.evaluate(() => window.scrollY);
			must(over > 1000, `only scrolled to ${over}`);
			must(passed === "", `scrolling said: ${passed}`);
			const moved = await heard(page, () =>
				page.locator(".post-line").first().hover()
			);
			must(moved !== "", "a real move after it says nothing");
			return `${over}px in silence`;
		},
	],
	[
		"scrolling is silent after a click that never moved the pointer",
		"/",
		{},
		async (page) => {
			await page.mouse.move(500, 450);
			await page.evaluate(() =>
				localStorage.setItem("lab:sfx", '{"enabled":true,"volume":1}')
			);
			await page.addInitScript(recordVoices);
			await page.reload();
			await page.waitForTimeout(1500);
			await page.mouse.down();
			await page.mouse.up();
			const passed = await heard(page, async () => {
				for (let step = 0; step < 16; step += 1) {
					await page.mouse.wheel(0, 120);
					await page.waitForTimeout(100);
				}
			});
			must(passed === "", `scrolling said: ${passed}`);
			return "in silence";
		},
	],
	[
		"copying in trove sounds once",
		"/trove/app-button",
		{ permissions: ["clipboard-read", "clipboard-write"] },
		async (page) => {
			await listening(page, "/trove/app-button");
			await page.click('button[aria-label="sound"]');
			const said = [];
			for (const button of [
				page.locator(".agent-setup button"),
				page.locator(".copy-file-head button").first(),
			]) {
				await button.hover();
				said.push(await heard(page, () => button.click()));
			}
			must(
				said.every((voices) => voices === "220 440 noise"),
				said.join(" | ")
			);
			return said.join(" | ");
		},
	],
	[
		"a busier day on the github graph sounds, and higher",
		"/",
		{},
		async (page) => {
			await listening(page);
			await page.click('button[aria-label="sound"]');
			const graph = page.locator(".year-long");
			await graph.scrollIntoViewIfNeeded();
			const said = [];
			for (const level of [1, 4]) {
				await page.mouse.move(2, 500);
				said.push(
					await heard(page, () => graph.locator(`.yt-${level}`).last().hover())
				);
			}
			must(said[0] && said[1] && said[0] !== said[1], said.join(", "));
			return said.join(", ");
		},
	],
	[
		"snake plays",
		"/work",
		{},
		async (page) => {
			const board = page.locator(".game-board");
			await board.scrollIntoViewIfNeeded();
			await page.click('button[aria-label="sound"]');
			await board.getByRole("button", { name: "play" }).click();
			await page.keyboard.press("ArrowDown");
			await page.waitForTimeout(400);
			const status = await board.getAttribute("data-status");
			must(status === "playing", `status is ${status}`);
			await shot(page, "snake");
			return status;
		},
	],
	[
		"snake is at the foot of every page",
		"/",
		{},
		async (page) => {
			const paths = ["/", "/work", "/projects", "/blog", "/trove", "/watch"];
			paths.push("/publications", "/about", "/gear", "/brand", "/resume");
			for (const path of paths) {
				await page.goto(ORIGIN + path);
				must(await page.locator(".game-board").count(), `none on ${path}`);
			}
			return `${paths.length} of ${paths.length} pages`;
		},
	],
	[
		"resume draws the pdf",
		"/work",
		{},
		async (page) => {
			const pdf = await (await fetch(RESUME)).arrayBuffer();
			await page.route("**/files/resume.pdf", (route) =>
				route.fulfill({
					body: Buffer.from(pdf),
					contentType: "application/pdf",
				})
			);
			await page.goto(`${ORIGIN}/resume`);
			await page.waitForSelector(".resume-page canvas");
			return `${await page.locator(".resume-page canvas").count()} page drawn`;
		},
	],
	[
		"strip leads with a different film on reload",
		"/",
		{ layout: "strip" },
		async (page) => {
			const seen = [];
			for (let visit = 0; visit < 5; visit += 1) {
				/* the film is picked once the page is live, which it records */
				await page.evaluate(() => sessionStorage.removeItem("strip:lead"));
				await page.reload();
				await page.waitForFunction(() => sessionStorage.getItem("strip:lead"));
				await page.waitForTimeout(200);
				seen.push(await page.locator(".hr-title").innerText());
			}
			must(new Set(seen).size > 1, `always ${seen[0]}`);
			return seen.join(" / ");
		},
	],
	[
		"strip hides spotify when its api is silent",
		"/",
		{ layout: "strip" },
		async (page) => {
			await page.route("**/api/spotify", (route) => route.abort());
			await page.reload();
			await page.waitForTimeout(1200);
			const panels = await page.locator(".ab-spin:visible").count();
			must(panels === 0, `${panels} panels`);
			return "no panel";
		},
	],
	[
		"strip and classic hold the same posts",
		"/",
		{},
		async (page) => {
			const titles = () => page.locator(".post-line .t").allInnerTexts();
			const classic = await titles();
			await page.goto(`${ORIGIN}/?layout=strip`);
			const strip = await titles();
			must(classic.join() === strip.join(), "the lists differ");
			return `${classic.length} posts in both`;
		},
	],
	[
		"home shows umber, burrow, aarthiq, small",
		"/",
		{},
		async (page) => {
			const cards = page.locator(".features-compact .feature");
			const names = await cards.locator(".hl").allInnerTexts();
			must(names.join() === "umber,burrow,aarthiq", names.join());
			const { width } = await cards.first().boundingBox();
			must(width < 420, `${width}px wide`);
			return `${names.join(", ")} at ${Math.round(width)}px`;
		},
	],
	[
		"home posts are one size, two lines at most",
		"/",
		{ isMobile: true, viewport: PHONE },
		async (page) => {
			const lines = await page.locator(".post-line .t").evaluateAll((all) =>
				all.map((title) => {
					const style = getComputedStyle(title);
					return {
						lines: Math.round(
							title.clientHeight / Number.parseFloat(style.lineHeight)
						),
						size: style.fontSize,
					};
				})
			);
			must(new Set(lines.map(({ size }) => size)).size === 1, "sizes differ");
			must(
				lines.every((line) => line.lines <= 2),
				"over two lines"
			);
			return lines.map((line) => line.lines).join(", ");
		},
	],
	/* ekaksh, 2026-12-28: "a lot of things are being repeated again and
	   again": the header, side tabs, a contents list and a tag over each
	   heading all named the same areas */
	...[
		["/", "classic", DESKTOP],
		["/", "classic", PHONE],
		["/", "strip", DESKTOP],
		["/work", "classic", DESKTOP],
		["/projects", "classic", DESKTOP],
		["/blog", "classic", DESKTOP],
		["/trove", "classic", DESKTOP],
		["/about", "classic", DESKTOP],
	].map(([path, layout, viewport]) => [
		`the first and last screens name each area once, ${path} (${layout}, ${viewport.width})`,
		path,
		{ layout, viewport },
		async (page) => {
			const areas = await page
				.locator(".navlinks a")
				.evaluateAll((links) => links.map((link) => link.textContent.trim()));
			must(areas.length === 5, `${areas.length} areas in the header`);
			for (const end of ["top", "foot"]) {
				await page.evaluate(
					(where) =>
						window.scrollTo({
							behavior: "instant",
							top: where === "top" ? 0 : document.body.scrollHeight,
						}),
					end
				);
				await page.waitForTimeout(end === "top" ? 0 : 1800);
				const said = await page.evaluate(() =>
					[...document.querySelectorAll("a, h1, h2, .mark")]
						.filter((item) => {
							const box = item.getBoundingClientRect();
							return (
								box.width > 1 &&
								box.right > 0 &&
								box.left < window.innerWidth &&
								box.bottom > 0 &&
								box.top < window.innerHeight
							);
						})
						.map((item) => item.textContent.trim())
				);
				const again = areas.filter(
					(area) => said.filter((words) => words === area).length !== 1
				);
				must(again.length === 0, `not once at the ${end}: ${again.join(", ")}`);
			}
			return areas.join(", ");
		},
	]),
	[
		"no marker on text that wraps",
		"/",
		{ isMobile: true, viewport: PHONE },
		async (page) => {
			let marks = 0;
			for (const path of ["/", "/work", "/work/fpv-labs", "/projects"]) {
				await page.goto(ORIGIN + path);
				const all = await page
					.locator(".hl")
					.evaluateAll((items) =>
						items.map((item) => item.getClientRects().length)
					);
				must(
					all.every((rects) => rects <= 1),
					`a marker wraps on ${path}`
				);
				marks += all.length;
			}
			return `${marks} markers, none wraps`;
		},
	],
	[
		"case study shots follow the theme",
		"/work/fpv-labs",
		{ colorScheme: "dark" },
		async (page) => {
			const shown = () =>
				page
					.locator(".stage-screens img:visible")
					.evaluateAll((all) => all.map((image) => image.src));
			const dark = await shown();
			must(
				dark.every((src) => src.includes("_dark")),
				dark.join()
			);
			await page.click(".theme-btn");
			await page.waitForTimeout(500);
			const light = await shown();
			must(!light.some((src) => src.includes("_dark")), light.join());
			return `${dark.length} dark, ${light.length} light`;
		},
	],
	...["/", "/blog/mobile-ar-recorder-end-to-end"].map((path) => [
		`tab shows its focus, ${path}`,
		path,
		{},
		async (page) => {
			const stops = 14;
			for (let stop = 0; stop < stops; stop += 1) {
				await page.keyboard.press("Tab");
				const seen = await page.evaluate(() => {
					const { outlineStyle, outlineWidth } = getComputedStyle(
						document.activeElement
					);
					return outlineStyle !== "none" && outlineWidth !== "0px";
				});
				must(seen, `stop ${stop + 1} has no outline`);
			}
			await shot(page, path === "/" ? "focus-home" : "focus-post");
			return `${stops} stops`;
		},
	]),
	...["classic", "strip"].map((layout) => [
		`reduced motion stops the motion, ${layout}`,
		"/",
		{ layout, reducedMotion: "reduce" },
		async (page) => {
			await page.waitForTimeout(800);
			const running = await page.evaluate(
				() =>
					document
						.getAnimations()
						.filter((animation) => animation.playState === "running").length +
					[...document.querySelectorAll("video")].filter(
						(video) => !video.paused
					).length
			);
			must(running === 0, `${running} still running`);
			return "nothing running";
		},
	]),
	[
		"touch at 390: rows open, nothing needs hover",
		"/",
		{ hasTouch: true, isMobile: true, viewport: PHONE },
		async (page) => {
			const row = page.locator(".roll-row").first();
			await row.tap();
			await page.waitForURL("**/work/bullzeye");
			const spill = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			);
			must(spill <= 0, `${spill}px too wide`);
			return "opened the role";
		},
	],
	...[
		["/work/zuai", 320],
		["/work/zuai", 390],
		["/work/zuai", 1024],
		["/work/zuai", 1440],
		/* the longest name that is one unbroken line */
		["/projects/browser-automation", 320],
		["/projects/browser-automation", 390],
	].map(([path, width]) => [
		`a long name fits its page at ${width}, ${path}`,
		path,
		{ viewport: { height: 900, width } },
		async (page) => {
			const { ledeTop, ledeLeft, right, bottom } = await page.evaluate(() => {
				const range = document.createRange();
				range.selectNodeContents(document.querySelector(".case-title"));
				const name = range.getBoundingClientRect();
				const lede = document
					.querySelector(".case-lede")
					.getBoundingClientRect();
				return {
					bottom: name.bottom,
					ledeLeft: lede.left,
					ledeTop: lede.top,
					right: name.right,
				};
			});
			must(right <= width, `it ends at ${right} of ${width}`);
			must(right <= ledeLeft || bottom <= ledeTop, "it runs into the lede");
			return `ends at ${Math.round(right)}`;
		},
	]),
	...[390, 640, 768, 1024].map((width) => [
		`strip's about cards open on screen at ${width}`,
		"/",
		{ layout: "strip", viewport: { height: 900, width } },
		async (page) => {
			const faces = page.locator(".face-button");
			await faces.first().waitFor();
			const count = await faces.count();
			must(count === 3, `${count} faces, not 3`);
			for (let index = 0; index < count; index += 1) {
				await faces.nth(index).focus();
				const { left, right } = await page
					.locator(".face-card")
					.nth(index)
					.evaluate((card) => {
						for (const motion of card.getAnimations()) {
							motion.finish();
						}
						return card.getBoundingClientRect();
					});
				must(left >= 0 && right <= width, `${left} to ${right} of ${width}`);
			}
			return `${count} cards`;
		},
	]),
	...[1440, 390].map((width) => [
		`strip's portraits are small and scattered at ${width}`,
		"/",
		{ layout: "strip", viewport: { height: 900, width } },
		async (page) => {
			const faces = page.locator(".face-button");
			await faces.first().waitFor();
			const boxes = await faces.evaluateAll((buttons) =>
				buttons.map((button) => {
					/* a face is dealt a spot in its list, in pixels from its corner */
					const spot = button.closest(".face-spot");
					return {
						size: button.offsetWidth,
						x: spot.offsetLeft,
						y: spot.offsetTop,
					};
				})
			);
			must(boxes.length === 3, `${boxes.length} faces, not 3`);
			const sizes = boxes.map(({ size }) => size);
			must(
				sizes.every((size) => size >= 48 && size <= 64),
				`${sizes.join(", ")}px across`
			);
			const right = Math.max(...boxes.map(({ size, x }) => x + size));
			const bottom = Math.max(...boxes.map(({ size, y }) => y + size));
			must(right <= 210 && bottom <= 150, `scattered over ${right}x${bottom}`);
			return `${sizes.join(", ")}px, within ${right}x${bottom}`;
		},
	]),
	[
		"strip's portraits open a card, can be thrown, and are dealt anew",
		"/",
		{ layout: "strip" },
		async (page) => {
			const deals = new Set();
			const faces = page.locator(".face-button");
			for (let visit = 0; visit < 5; visit += 1) {
				await faces.first().waitFor();
				deals.add(
					await page
						.locator(".face-spot")
						.evaluateAll((spots) =>
							spots.map((spot) => `${spot.style.left} ${spot.style.top}`).join()
						)
				);
				await page.reload();
			}
			must(deals.size > 1, "five visits, one deal");
			await faces.first().waitFor();
			await faces.first().focus();
			await page.waitForTimeout(1500);
			const before = await faces.first().boundingBox();
			const x = before.x + before.width / 2;
			const y = before.y + before.height / 2;
			await page.mouse.move(x, y);
			await page.waitForTimeout(500);
			const card = page.locator(".face-card").first();
			must(await card.isVisible(), "no card on hover");
			await page.mouse.down();
			await page.mouse.move(x + 60, y + 60, { steps: 6 });
			await page.mouse.move(x + 160, y + 120, { steps: 4 });
			await page.mouse.up();
			await page.waitForTimeout(900);
			const after = await faces.first().boundingBox();
			const moved = Math.round(
				Math.hypot(after.x - before.x, after.y - before.y)
			);
			must(moved > 60, `it moved ${moved}px`);
			return `${deals.size} deals in 5 visits, thrown ${moved}px`;
		},
	],
	...[
		["/watch", "classic", "h1", "videos"],
		["/publications", "classic", "h1", "publications"],
		["/trove", "classic", "h1", "flutter components"],
		["/gear", "classic", "h1", "gear"],
		["/work", "classic", "h1", "where i've worked"],
		["/", "classic", "#work-h", "where i've worked"],
		["/", "classic", "#projects-h", "projects"],
		["/", "strip", "#glance-title", "where i've worked"],
		["/", "strip", "#expert-title", "what i do"],
		["/", "strip", "#builds-title", "projects"],
	].map(([path, layout, selector, words]) => [
		`${path} (${layout}) says "${words}" once, plainly`,
		path,
		{ layout },
		async (page) => {
			const heading = page.locator(`main ${selector}`);
			must((await heading.count()) === 1, "not one heading");
			const said = (await heading.innerText()).trim();
			must(said === words, `it says "${said}"`);
			/* the tag beside a heading may not repeat it, in one or in many */
			const tags = await heading.evaluate((title) =>
				[
					...title
						.closest("section, header")
						.querySelectorAll(".mark, .note, .home-tag p"),
				].map((tag) => tag.textContent.trim())
			);
			const again = tags.find((tag) =>
				tag.split(" ").some((word) => `${word}s` === words || word === words)
			);
			must(!again, `"${again}" stands beside it`);
			return tags.join(" / ") || "no tag";
		},
	]),
	...[
		[1200, 620],
		[1280, 720],
		[1440, 900],
		[1920, 1080],
	].map(([width, height]) => [
		`each strip panel is one full screen at ${width} by ${height}`,
		"/",
		{ layout: "strip", viewport: { height, width } },
		async (page) => {
			await page.locator(".face-button").first().waitFor();
			const panels = await page.evaluate(() =>
				[...document.querySelectorAll(".sw-track > .s-area")].map((panel) => {
					const box = panel.getBoundingClientRect();
					const name = panel.getAttribute("aria-labelledby");
					/* the lowest thing on it, text or picture */
					const low = [...panel.querySelectorAll("a, p, li, button, svg, img")]
						.filter(
							(item) => !item.closest(".face-card, .cycle-screen, dialog")
						)
						.map((item) => item.getBoundingClientRect())
						.filter((item) => item.width && item.height);
					/* nothing in the text column may stand on what's under it */
					const stack = [
						...panel.querySelectorAll(
							".area-title, .s-process-meta, .s-glance-col, .area-side-in, .year, .hm-feature, .s-more-link"
						),
					].map((item) => item.getBoundingClientRect());
					const over = stack.some((a, index) =>
						stack
							.slice(index + 1)
							.some(
								(b) =>
									Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
									Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
							)
					);
					return {
						foot: Math.max(...low.map((item) => item.bottom)) / innerHeight,
						name,
						over,
						wide: Math.round(box.width) === innerWidth,
					};
				})
			);
			must(panels.length >= 6, `${panels.length} panels`);
			for (const { foot, name, over, wide } of panels) {
				must(wide, `${name} isn't a screen wide`);
				must(!over, `${name}: one part stands on another`);
				must(foot > 0.8 && foot <= 1, `${name} ends at ${foot.toFixed(2)}`);
			}
			return `${panels.length} panels`;
		},
	]),
	[
		"watch has reels, films and sessions, the reels newest first",
		"/watch",
		{},
		async (page) => {
			const groups = await page.locator("main h2").allInnerTexts();
			must(groups.join() === "reels,films,sessions", groups.join());
			const dates = await page.locator(".watch-reel .film-run").allInnerTexts();
			must(dates.length === 8, `${dates.length} reels`);
			const times = dates.map((date) => new Date(date).getTime());
			must(
				times.every((time, index) => index === 0 || time <= times[index - 1]),
				dates.join("; ")
			);
			const films = await page
				.locator(".watch-film-name")
				.evaluateAll((links) => links.map((link) => link.pathname));
			must(
				films.join() === "/projects/umber,/projects/aarthiqai",
				films.join()
			);
			const sessions = await page.locator(".films > li").count();
			must(sessions === 5, `${sessions} sessions`);
			const total = 8 + films.length + sessions;
			const note = await page.locator("main .note").first().innerText();
			must(note === `${total} in total`, note);
			return `8 reels, ${films.length} films, ${sessions} sessions`;
		},
	],
	...[
		["a reel", ".watch-reel", 2, "/media/reels/", {}],
		["a film", ".watch-film", 0, "/videos/umber/launch.mp4", {}],
		["a reel on a phone", ".watch-reel", 1, "/media/reels/", PHONE_TOUCH],
	].map(([name, selector, index, file, options]) => [
		`${name} plays with sound when it's pressed, and not before`,
		"/",
		options,
		async (page) => {
			const asked = [];
			page.on("request", (request) => {
				if (request.url().includes(".mp4")) {
					asked.push(new URL(request.url()).pathname);
				}
			});
			await page.goto(`${ORIGIN}/watch`);
			await page.evaluate(async () => {
				for (let y = 0; y < document.body.scrollHeight; y += 500) {
					window.scrollTo(0, y);
					await new Promise((done) => setTimeout(done, 100));
				}
				window.scrollTo(0, 0);
			});
			must(asked.length === 0, `${asked[0]} was fetched before a press`);
			const cover = page.locator(selector).nth(index);
			await cover.focus();
			await page.keyboard.press("Enter");
			await page.waitForFunction(
				() => {
					const film = document.querySelector("dialog[open] video");
					return film && !film.paused && film.currentTime > 0.2;
				},
				undefined,
				{ timeout: 8000 }
			);
			const playing = await page.evaluate(() => ({
				captions: document.querySelector("dialog[open] track").src,
				count: [...document.querySelectorAll("video")].filter(
					(film) => !film.paused
				).length,
				/* a phone's window grows with a page that is too wide, so it's the
				   screen that is asked */
				frame: document
					.querySelector("dialog[open] .player-frame")
					.getBoundingClientRect()
					.toJSON(),
				muted: document.querySelector("dialog[open] video").muted,
				page: document.documentElement.scrollWidth,
			}));
			const screen = page.viewportSize();
			must(!playing.muted, "it is muted");
			must(playing.count === 1, `${playing.count} play at once`);
			must(playing.page <= screen.width, `the page is ${playing.page}px wide`);
			const { bottom, left, right, top } = playing.frame;
			must(
				left >= 0 &&
					right <= screen.width &&
					top >= 0 &&
					bottom <= screen.height,
				`the picture is off the screen: ${left},${top} to ${right},${bottom}`
			);
			must(
				asked.every((path) => path.includes(file)),
				asked.join(", ")
			);
			must(
				selector === ".watch-film" || playing.captions.endsWith(".vtt"),
				"no captions"
			);
			await shot(page, `watch-${name.replaceAll(" ", "-")}`);
			await page.keyboard.press("Escape");
			await page.waitForTimeout(300);
			const after = await page.evaluate(() => ({
				open: Boolean(document.querySelector("dialog[open]")),
				playing: [...document.querySelectorAll("video")].some(
					(film) => !film.paused
				),
			}));
			must(!(after.open || after.playing), "escape leaves it playing");
			const back = await cover.evaluate(
				(button) => button === document.activeElement
			);
			must(back, "the focus is not back on its cover");
			return "sound on, escape gives the focus back";
		},
	]),
	[
		"a reel and a film found in search open on watch",
		"/blog",
		{},
		async (page) => {
			for (const [query, id] of [
				["dwarka", "reel-DerCwzLCNFR"],
				["umber film", "film-umber"],
			]) {
				await page.keyboard.press("s");
				await page.locator('input[aria-label="search"]').fill(query);
				await page.locator(`[aria-label="results"] a[href$="#${id}"]`).click();
				await page.waitForURL(`**/watch#${id}`, { timeout: 5000 });
				await page.locator(`[id="${id}"]`).waitFor({ timeout: 5000 });
				await page.waitForTimeout(600);
				const { bottom, top } = await page
					.locator(`[id="${id}"]`)
					.evaluate((item) => item.getBoundingClientRect().toJSON());
				must(top >= 0 && bottom <= 960, `${id} stands at ${top} to ${bottom}`);
			}
			return "2 of 2";
		},
	],
	[
		"two steps side by side reach both edges of the page",
		"/projects/umber",
		{},
		async (page) => {
			const { left, right, widths } = await page.evaluate(() => {
				const story = document
					.querySelector(".case-story")
					.getBoundingClientRect();
				const shown = [...document.querySelectorAll(".step-shown")].map(
					(step) => step.getBoundingClientRect()
				);
				return {
					left: Math.round(shown[0].left - story.left),
					right: Math.round(story.right - shown.at(-1).right),
					widths: shown.map((step) => Math.round(step.width)),
				};
			});
			must(left === 0 && right === 0, `${left}px and ${right}px short`);
			must(new Set(widths).size === 1, `${widths.join(" and ")}px wide`);
			return `${widths.length} steps, ${widths[0]}px each`;
		},
	],
	...[
		["one team", ["merlin"], 0, {}],
		["three teams in a hurry", ["fpv-labs", "digital-domi", "merlin"], 90, {}],
		["the team with no screens, and back", ["team-black-box", "zuai"], 700, {}],
		["one team, stacked", ["merlin"], 0, { viewport: PHONE }],
		["one team, less motion", ["merlin"], 0, { reducedMotion: "reduce" }],
	].map(([name, picks, apart, options]) => [
		`picking ${name}: the phones and their mat stay where they are`,
		"/",
		{ layout: "strip", ...options },
		async (page) => {
			await toStripPanel(page, ".s-work");
			const moves = await page.evaluate(
				async ([slugs, gap]) => {
					const wait = (time) =>
						new Promise((done) => {
							setTimeout(done, time);
						});
					/* the mat, and every phone of the team that's up */
					const spots = () => {
						const teams = document.querySelectorAll(".s-shots .s-team");
						const up = teams.length > 0 ? [...teams].at(-1) : document;
						return [
							document.querySelector(".s-shots"),
							...up.querySelectorAll(".cycle"),
						]
							.map((item) => item.getBoundingClientRect())
							.filter((box) => box.width > 0)
							.map(({ height, left, top, width }) => [
								left,
								top,
								width,
								height,
							]);
					};
					/* two teams with a different number of phones never show at once */
					let crowd = 0;
					const shown = () =>
						[...document.querySelectorAll(".s-shots .s-team")].filter(
							(team) =>
								getComputedStyle(team).opacity *
									getComputedStyle(team.firstElementChild).opacity >
								0.25
						);
					let seen = [];
					for (const [index, slug] of slugs.entries()) {
						document.querySelector(`[data-slug="${slug}"]`).click();
						seen = [];
						const until = index === slugs.length - 1 ? 600 : gap;
						const start = performance.now();
						while (performance.now() - start < until) {
							await new Promise(requestAnimationFrame);
							seen.push(spots());
							const counts = shown().map(
								(team) => team.querySelectorAll(".cycle").length
							);
							if (new Set(counts).size > 1) {
								crowd += 1;
							}
						}
					}
					await wait(600);
					const rest = spots();
					return {
						crowd,
						frames: seen.length,
						most: Math.round(
							Math.max(
								...seen.flatMap((frame) =>
									frame.flatMap((box, item) =>
										box.map((side, at) => Math.abs(side - rest[item][at]))
									)
								)
							)
						),
						teams: document.querySelectorAll(".s-shots .s-team").length,
						up: document.querySelector(".s-process-title").innerText,
					};
				},
				[picks, apart]
			);
			must(moves.most <= 16, `they move ${moves.most}px`);
			must(moves.crowd === 0, `three phones at once for ${moves.crowd} frames`);
			must(moves.teams <= 1, `${moves.teams} teams are left on the mat`);
			return `${moves.most}px at most over ${moves.frames} frames`;
		},
	]),
	[
		"a phone pressed with a mouse shows no focus ring, one reached by tab does",
		"/",
		{ layout: "strip" },
		async (page) => {
			await toStripPanel(page, ".s-work");
			const phone = page.locator(".s-shots button.cycle").last();
			const ring = () =>
				phone.evaluate((item) => getComputedStyle(item).outlineStyle);
			await phone.click();
			await page.keyboard.press("ArrowDown");
			await page.waitForTimeout(200);
			must((await ring()) === "none", "a ring after a press and a key");
			await page.locator('[data-slug="bullzeye"]').focus();
			await page.keyboard.press("Tab");
			must((await ring()) === "solid", "no ring for the keyboard");
			return "none, then solid";
		},
	],
	[
		"a team picked with the mouse after the arrow keys is the only one outlined",
		"/",
		{ layout: "strip" },
		async (page) => {
			await toStripPanel(page, ".s-work");
			await page.locator('[data-slug="bullzeye"]').focus();
			await page.keyboard.press("ArrowRight");
			await page.keyboard.press("ArrowRight");
			await page.locator('[data-slug="merlin"]').click();
			await page.waitForTimeout(300);
			const outlined = await page
				.locator(".s-logo")
				.evaluateAll((tiles) =>
					tiles
						.filter((tile) => getComputedStyle(tile).outlineStyle !== "none")
						.map((tile) => tile.dataset.slug)
				);
			must(outlined.join() === "merlin", outlined.join(", "));
			return "merlin";
		},
	],
	[
		"picking a project keeps its stage where it is",
		"/",
		{ layout: "strip" },
		async (page) => {
			await toStripPanel(page, ".s-builds");
			const most = await page.evaluate(async () => {
				const spots = () =>
					[
						...document.querySelectorAll(
							".hm-stage .hm-feature-media, .hm-tabs"
						),
					]
						.map((item) => item.getBoundingClientRect())
						.map(({ left, top }) => [left, top]);
				let far = 0;
				for (const slug of ["burrow", "aarthiqai", "umber"]) {
					document.querySelector(`.hm-list-link[data-slug="${slug}"]`).click();
					const seen = [];
					const start = performance.now();
					while (performance.now() - start < 600) {
						await new Promise(requestAnimationFrame);
						seen.push(spots());
					}
					const rest = spots();
					for (const frame of seen) {
						for (const [item, box] of frame.entries()) {
							for (const [at, side] of box.entries()) {
								far = Math.max(far, Math.abs(side - rest[item][at]));
							}
						}
					}
				}
				return Math.round(far);
			});
			must(most <= 16, `it moves ${most}px`);
			return `${most}px at most`;
		},
	],
	...[150, 300, 800].map((apart) => [
		`four page keys ${apart}ms apart turn four panels`,
		"/",
		{ layout: "strip" },
		async (page) => {
			await page.locator(".face-button").first().waitFor();
			await page.waitForTimeout(600);
			for (let press = 0; press < 4; press += 1) {
				await page.keyboard.press("PageDown");
				await page.waitForTimeout(apart);
			}
			await page.waitForTimeout(1500);
			const at = await page.evaluate(() => scrollY / innerWidth);
			must(Math.abs(at - 4) < 0.01, `they reach panel ${at.toFixed(2)}`);
			return "panel 4";
		},
	]),
	...[
		[1440, 900],
		[1280, 720],
	].map(([width, height]) => [
		`page up from strip's foot stops on its last panel at ${width}`,
		"/",
		{ layout: "strip", viewport: { height, width } },
		async (page) => {
			await page.locator(".face-button").first().waitFor();
			await page.waitForTimeout(600);
			await page.evaluate(() =>
				window.scrollTo({
					behavior: "instant",
					top: document.body.scrollHeight,
				})
			);
			await page.waitForTimeout(600);
			const stops = [];
			for (let press = 0; press < 4; press += 1) {
				await page.keyboard.press("PageUp");
				await page.waitForTimeout(1500);
				stops.push(await page.evaluate(() => scrollY / innerWidth));
			}
			const on = stops.filter((stop) => stop <= 6);
			must(on.length > 0 && on[0] === 6, `it stops at ${stops.join(", ")}`);
			must(
				on.every((stop) => Number.isInteger(stop)),
				`it stops at ${stops.join(", ")}`
			);
			return stops.map((stop) => stop.toFixed(2)).join(", ");
		},
	]),
	...[
		["a reel", "/watch", "classic", ".watch-reel", ".player-frame", {}],
		["a film", "/watch", "classic", ".watch-film", ".player-frame", {}],
		["strip's film", "/", "strip", ".hm-feature-film", ".film-frame", {}],
		[
			"a reel on a phone",
			"/watch",
			"classic",
			".watch-reel",
			".player-frame",
			PHONE_TOUCH,
		],
	].map(([name, path, layout, cover, frame, options]) => [
		`a press beside ${name} closes it, a press on it doesn't`,
		path,
		{ layout, ...options },
		async (page) => {
			if (layout === "strip") {
				await toStripPanel(page, ".s-builds");
			}
			await page.locator(cover).first().click();
			const picture = page.locator(`dialog[open] ${frame}`);
			await picture.waitFor();
			await page.waitForTimeout(1200);
			const { height, width, x, y } = await picture.boundingBox();
			await page.mouse.click(x + width / 2, y + height / 2);
			await page.waitForTimeout(300);
			must(await picture.isVisible(), "a press on the picture closed it");
			await page.mouse.click(4, page.viewportSize().height / 2);
			await page.waitForTimeout(1200);
			must(!(await picture.isVisible()), "a press beside it left it open");
			return "closed";
		},
	]),
	...[
		["light", 1440],
		["dark", 1440],
		["light", 390],
		["dark", 390],
	].map(([colorScheme, width]) => [
		`every picture stands on the one neutral mat, ${colorScheme} at ${width}`,
		"/",
		{ colorScheme, viewport: { height: 900, width } },
		async (page) => {
			let mats = 0;
			const wrong = [];
			for (const path of [
				...["/?layout=strip", "/?layout=classic", "/work", "/projects"],
				...["/trove", "/trove/app-button", "/blog", "/work/fpv-labs"],
				...["/work/merlin", "/projects/umber", "/projects/burrow"],
			]) {
				await page.goto(ORIGIN + path);
				await page.waitForTimeout(300);
				const seen = await page.evaluate(() => {
					const canvas = document.createElement("canvas").getContext("2d", {
						willReadFrequently: true,
					});
					const rgb = (colour) => {
						canvas.clearRect(0, 0, 1, 1);
						canvas.fillStyle = colour;
						canvas.fillRect(0, 0, 1, 1);
						return [...canvas.getImageData(0, 0, 1, 1).data];
					};
					const sheet = document.createElement("i");
					sheet.style.background = "var(--mat, red)";
					document.body.append(sheet);
					const mat = rgb(getComputedStyle(sheet).backgroundColor).join();
					sheet.remove();
					const known =
						".shipped, .feature-mat, .now-role, .piece-still, .case-stage, .shots, .close-ups, .chapter-number, .lead-figure, .demo-stage, .s-shots, .s-logo, .s-builds .hm-feature-media";
					/* whatever a picture stands on, whether this list knows it or not */
					const under = [...document.querySelectorAll("main :is(img, video)")]
						.flatMap((picture) => {
							const found = [];
							let box = picture.parentElement;
							while (box && box.tagName !== "MAIN") {
								found.push(box);
								box = box.parentElement;
							}
							return found;
						})
						.filter((box) => {
							const [red, green, blue, alpha] = rgb(
								getComputedStyle(box).backgroundColor
							);
							const most = Math.max(red, green, blue);
							return alpha > 0 && most - Math.min(red, green, blue) > 14;
						});
					const boxes = [...document.querySelectorAll(known)].filter((box) => {
						const [, , , alpha] = rgb(getComputedStyle(box).backgroundColor);
						return box.offsetWidth > 0 && alpha > 0;
					});
					const off = boxes.filter(
						(box) => rgb(getComputedStyle(box).backgroundColor).join() !== mat
					);
					return {
						mats: boxes.length,
						off: [...new Set([...off, ...under])].map(
							(box) =>
								`${box.className} ${getComputedStyle(box).backgroundColor}`
						),
					};
				});
				mats += seen.mats;
				wrong.push(...seen.off.map((box) => `${path} ${box}`));
			}
			must(mats > 20, `only ${mats} mats seen`);
			must(wrong.length === 0, `${wrong.length} not: ${wrong[0]}`);
			return `${mats} mats`;
		},
	]),
	...["PageDown", "Space"].map((key) => [
		`${key} turns strip one panel at a time`,
		"/",
		{ layout: "strip" },
		async (page) => {
			await page.locator(".face-button").first().waitFor();
			await page.waitForTimeout(600);
			/* how far the panel nearest the left edge stands from it */
			const off = () =>
				page.evaluate(() =>
					Math.min(
						...[...document.querySelectorAll(".sw-track > *")].map((panel) =>
							Math.abs(Math.round(panel.getBoundingClientRect().left))
						)
					)
				);
			const panels = await page.locator(".sw-track > *").count();
			for (let press = 1; press < panels; press += 1) {
				await page.keyboard.press(key);
				await page.waitForTimeout(1500);
				const gap = await off();
				must(gap <= 4, `press ${press} stops ${gap}px between two panels`);
				const at = await page.evaluate(() => scrollY / innerWidth);
				must(Math.round(at) === press, `press ${press} is at panel ${at}`);
			}
			await page.keyboard.press(key === "Space" ? "Shift+Space" : "PageUp");
			await page.waitForTimeout(1500);
			const back = await page.evaluate(() => scrollY / innerWidth);
			must(Math.round(back) === panels - 2, `back goes to ${back}`);
			const before = await page.evaluate(() => scrollY);
			await page.keyboard.press("ArrowDown");
			await page.waitForTimeout(700);
			const arrow = (await page.evaluate(() => scrollY)) - before;
			must(arrow > 0 && arrow < 400, `an arrow key moves ${arrow}px`);
			return `${panels} panels, an arrow still moves ${Math.round(arrow)}px`;
		},
	]),
	...["fpv-labs", "digital-domi", "merlin", "bullzeye"].map((slug) => [
		`no chapter leaves a column empty, ${slug}`,
		`/work/${slug}`,
		{},
		async (page) => {
			const empty = await page.evaluate(() =>
				[...document.querySelectorAll(".chapter")].flatMap((chapter) => {
					const title = chapter.querySelector("h2").textContent;
					const body = chapter.querySelector(".chapter-body");
					const screens = chapter.querySelector(".shots");
					if (body && getComputedStyle(body).columnCount !== "auto") {
						return [`${title}: a line stranded in a second column`];
					}
					const mat = getComputedStyle(chapter).backgroundColor;
					return screens && mat === "rgba(0, 0, 0, 0)"
						? [`${title}: bare paper beside the screens`]
						: [];
				})
			);
			must(empty.length === 0, empty.join("; "));
			return "none";
		},
	]),
	...["/", "/work"].map((path) => [
		`a role's name opens it from its first letter, ${path}`,
		path,
		{ viewport: { height: 800, width: 1280 } },
		async (page) => {
			const name = page.locator(".roll-name .ln, .axis-name .ln").first();
			await name.evaluate((link) =>
				link.scrollIntoView({ behavior: "instant", block: "center" })
			);
			const { height, x, y } = await name.boundingBox();
			await page.mouse.click(x + 10, y + height / 2);
			await page.waitForURL("**/work/*", { timeout: 5000 });
			return "opened the role";
		},
	]),
	[
		"strip's four words fit a 320 phone",
		"/",
		{ layout: "strip", viewport: { height: 700, width: 320 } },
		async (page) => {
			const { column, right } = await page.evaluate(() => ({
				column: document.querySelector(".s-words").getBoundingClientRect()
					.right,
				right: Math.max(
					...[...document.querySelectorAll(".s-word")].map(
						(word) => word.getBoundingClientRect().right
					)
				),
			}));
			must(right <= 320 && right <= column + 1, `${right} of ${column}`);
			return `end at ${Math.round(right)}`;
		},
	],
	...[390, 640, 1440].map((width) => [
		`case study screens are whole at ${width}`,
		"/work/digital-domi",
		{ viewport: { height: 900, width } },
		async (page) => {
			const { cut, count } = await page
				.locator(".case :is(.stage-screens, .shots) > li")
				.evaluateAll((screens) => ({
					count: screens.length,
					cut: screens.filter(
						(screen) =>
							screen.getBoundingClientRect().bottom >
							screen.parentElement.getBoundingClientRect().bottom + 1
					).length,
				}));
			must(count > 0, "no screens");
			must(cut === 0, `${cut} of ${count} cut`);
			return `${count} screens`;
		},
	]),
	...[905, 940, 1024].map((width) => [
		`home's post titles are whole at ${width}`,
		"/",
		{ viewport: { height: 900, width } },
		async (page) => {
			const cut = await page
				.locator(".home-blog .post-line .t")
				.evaluateAll((titles) =>
					titles
						.filter((title) => title.scrollHeight > title.clientHeight + 1)
						.map((title) => title.textContent)
				);
			must(cut.length === 0, `cut: ${cut.join(", ")}`);
			return "none cut";
		},
	]),
	[
		"a phone gets every picture a desktop does",
		"/work/bullzeye",
		{ hasTouch: true, isMobile: true, viewport: PHONE },
		async (page) => {
			const shown = () =>
				page
					.locator(".case img")
					.evaluateAll((all) =>
						all
							.filter((image) => image.checkVisibility())
							.map((image) => new URL(image.src).pathname)
					);
			for (const slug of ["bullzeye", "digital-domi", "merlin", "zuai"]) {
				await page.goto(`${ORIGIN}/work/${slug}`);
				await page.setViewportSize(PHONE);
				const phone = await shown();
				await page.setViewportSize(DESKTOP);
				const desktop = await shown();
				must(phone.join() === desktop.join(), `${slug} loses a picture`);
			}
			return "4 of 4 case studies";
		},
	],
	...[700, 768, 900].map((height) => [
		`strip's work panel clears the header at ${height}px high`,
		"/",
		{ layout: "strip", viewport: { height, width: 1280 } },
		async (page) => {
			await page.waitForTimeout(1200);
			const tops = await page.evaluate(() => ({
				header: document.querySelector(".nav").getBoundingClientRect().bottom,
				title: document.querySelector("#glance-title").getBoundingClientRect()
					.top,
			}));
			must(
				tops.title >= tops.header,
				`title at ${Math.round(tops.title)}, header ends at ${Math.round(tops.header)}`
			);
			return `title at ${Math.round(tops.title)}, header ends at ${Math.round(tops.header)}`;
		},
	]),
	...["America/Los_Angeles", "Asia/Kolkata"].map((timezoneId) => [
		`a role's years are the same everywhere, ${timezoneId}`,
		"/work",
		{ timezoneId },
		async (page) => {
			const errors = [];
			page.on("pageerror", (error) => errors.push(error.message));
			await page.goto(`${ORIGIN}/work/team-black-box`);
			await page.waitForLoadState("networkidle");
			const when = await page.locator(".case-facts").innerText();
			must(when.includes("jan 2023 to jun 2023"), when);
			await page.goto(`${ORIGIN}/work`);
			await page.waitForLoadState("networkidle");
			/* the text a screen reader gets: on a desktop the bars show the dates */
			const roles = await page.locator(".axis-meta").allTextContents();
			const shown = await page.locator(".axis-when").allInnerTexts();
			must(shown.includes("jan 2023 to jun 2023"), shown.join("; "));
			must(roles.includes("mobile intern, 2023"), roles.join("; "));
			must(errors.length === 0, errors.join("; ").slice(0, 120));
			return "2023, no hydration error";
		},
	]),
	...[320, 390, 768, 1440].map((width) => [
		`the waiting snake is clear of the words at ${width}`,
		"/work",
		{ viewport: { height: 900, width } },
		async (page) => {
			await page.locator(".game-board").scrollIntoViewIfNeeded();
			await page.waitForTimeout(300);
			/* everything drawn on the board that isn't its paper, against the
			   boxes of the button and the hint */
			const { drawn, covered } = await page.evaluate(() => {
				const canvas = document.querySelector(".game-board canvas");
				const {
					data,
					height,
					width: wide,
				} = canvas
					.getContext("2d")
					.getImageData(0, 0, canvas.width, canvas.height);
				const box = canvas.getBoundingClientRect();
				const words = [
					...document.querySelectorAll(".game-veil .btn, .game-hint"),
				].map((item) => item.getBoundingClientRect());
				const found = { covered: 0, drawn: 0 };
				for (let at = 0; at < data.length; at += 4) {
					const paper =
						Math.abs(data[at] - data[0]) +
						Math.abs(data[at + 1] - data[1]) +
						Math.abs(data[at + 2] - data[2]);
					if (paper < 12) {
						continue;
					}
					found.drawn += 1;
					const x = box.left + (((at / 4) % wide) / wide) * box.width;
					const y = box.top + (Math.floor(at / 4 / wide) / height) * box.height;
					const hit = words.some(
						(word) =>
							x >= word.left &&
							x <= word.right &&
							y >= word.top &&
							y <= word.bottom
					);
					found.covered += hit ? 1 : 0;
				}
				return found;
			});
			must(drawn > 0, "nothing is drawn");
			must(covered === 0, `${covered} of ${drawn} drawn pixels under words`);
			return `0 of ${drawn} drawn pixels under words`;
		},
	]),
	[
		"the recorder's diagram fits a 390 phone, first visit and after",
		"/work",
		{ viewport: PHONE },
		async (page) => {
			for (let visit = 0; visit < 4; visit += 1) {
				await page.goto(`${ORIGIN}/blog/mobile-ar-recorder-end-to-end`);
				await page.waitForSelector(".mermaid-diagram svg");
				await page.waitForTimeout(600);
				const { box, drawn } = await page
					.locator(".mermaid-diagram")
					.first()
					.evaluate((diagram) => ({
						box: diagram.clientWidth,
						drawn: diagram.scrollWidth,
					}));
				must(drawn <= box, `visit ${visit + 1}: ${drawn}px in ${box}px`);
			}
			return "4 of 4 visits";
		},
	],
	...[320, 390, 768].map((width) => [
		`a post's diagrams fit or say they scroll at ${width}`,
		"/blog/mobile-ar-recorder-end-to-end",
		{ viewport: { height: 900, width } },
		async (page) => {
			await page.waitForSelector(".mermaid-diagram svg");
			await page.waitForTimeout(500);
			const found = await page.locator(".mermaid-diagram").evaluateAll((all) =>
				all.map((box) => ({
					says: box.parentElement
						.querySelector(".diagram-more")
						?.checkVisibility(),
					wide: box.scrollWidth > box.clientWidth + 1,
				}))
			);
			must(
				found.every((entry) => Boolean(entry.says) === entry.wide),
				JSON.stringify(found)
			);
			const scrolling = found.filter((entry) => entry.wide).length;
			return `${found.length} diagrams, ${scrolling} scroll and say so`;
		},
	]),
	...[320, 390, 1440].map((width) => [
		`install steps have room at ${width}`,
		"/trove/app-bottom-sheet",
		{ viewport: { height: 900, width } },
		async (page) => {
			const { cut, gap, rows } = await page.evaluate(() => {
				const steps = document.querySelectorAll(".fd-step");
				const text = (node, last) => {
					const range = document.createRange();
					range.selectNodeContents(node);
					const rects = [...range.getClientRects()];
					return last ? rects.at(-1) : rects[0];
				};
				const name = document.querySelector(".copy-file-name");
				const lines = document.querySelector(".copy-file-head .label");
				return {
					cut: name.scrollWidth > name.clientWidth,
					gap:
						text(steps[1].querySelector("h3"), false).top -
						text(steps[0].lastElementChild, true).bottom,
					rows: lines.getClientRects().length,
				};
			});
			must(gap >= 24, `${Math.round(gap)}px above step 2`);
			must(!cut && rows === 1, "the file's name or length doesn't fit");
			return `${Math.round(gap)}px above step 2, the file's name whole`;
		},
	]),
	...[
		"/work/fpv-labs",
		"/projects/umber",
		"/about",
		"/gear",
		"/publications",
	].map((path) => [
		`the page uses its whole width, ${path}`,
		path,
		{},
		async (page) => {
			/* the last block of the page ends on the same edges as the header's
				   content: a stray column would squeeze or push it */
			const { left, right } = await page.evaluate(() => {
				const main = document.querySelector("main") ?? document.body;
				const boxes = [
					...main.querySelectorAll(
						".case-stage, .me .year, .desk-grid, .poster-text"
					),
				].map((item) => item.getBoundingClientRect());
				return {
					left: Math.min(...boxes.map((box) => box.left)),
					right: Math.max(...boxes.map((box) => box.right)),
				};
			});
			must(left === 120 && right === 1320, `${left} to ${right}`);
			return `${left} to ${right}`;
		},
	]),
	...[320, 390, 768].map((width) => [
		`every page's text has the whole screen at ${width}`,
		"/",
		{ viewport: { height: 900, width } },
		async (page) => {
			const paths = [
				...["/", "/work", "/projects", "/blog", "/trove", "/watch"],
				...["/publications", "/about", "/gear", "/privacy", "/terms"],
				...["/work/fpv-labs", "/projects/umber", "/trove/app-bottom-sheet"],
				"/blog/mobile-ar-recorder-end-to-end",
				"/publications/mobileego-anywhere",
			];
			for (const path of paths) {
				await page.goto(ORIGIN + path);
				/* a page title and the longest paragraph: neither is squeezed */
				const { text, title } = await page.evaluate((screen) => {
					const words = [...document.querySelectorAll("main p, main li")];
					words.sort((a, b) => b.textContent.length - a.textContent.length);
					const name = document.querySelector("main h1");
					/* a name on one line has all the room it needs */
					const range = document.createRange();
					range.selectNodeContents(name);
					const lines = new Set(
						[...range.getClientRects()].map((line) =>
							Math.round(line.bottom / 8)
						)
					);
					const box = name.parentElement;
					/* a line too short to fill a phone says nothing about its room */
					const long = words[0]?.textContent.length > 120;
					return {
						text: long ? words[0].getBoundingClientRect().width : screen,
						title: lines.size > 1 ? box.getBoundingClientRect().width : screen,
					};
				}, width);
				const least = Math.min(width - 90, 420);
				must(title >= least, `${path}: the title has ${Math.round(title)}px`);
				must(text >= least - 40, `${path}: the text has ${Math.round(text)}px`);
			}
			return `${paths.length} of ${paths.length} pages`;
		},
	]),
	[
		"no two index pages open the same way",
		"/",
		{},
		async (page) => {
			const heads = new Map();
			const paths = ["/work", "/projects", "/blog", "/trove", "/watch"];
			paths.push("/publications", "/about", "/gear");
			for (const path of paths) {
				await page.goto(ORIGIN + path);
				/* where the first three things of the page stand, and how large the
				   title is: the old shared head gave all eight the same answer */
				const head = await page.evaluate(() => {
					const at = (element) => {
						const { left, top } = element.getBoundingClientRect();
						return `${Math.round(left)},${Math.round(top)}`;
					};
					const none = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
					const main = document.querySelector("main");
					const title = main.querySelector("h1");
					/* gear and publications say their name once, in the title */
					const tag = main.querySelector(".mark") ?? none;
					const picture = main.querySelector("img, video, dl, ol, b");
					return [
						getComputedStyle(title).fontSize,
						...[title, tag, picture].map(at),
					].join(" ");
				});
				const twin = heads.get(head);
				must(!twin, `${path} opens like ${twin}`);
				heads.set(head, path);
			}
			return `${heads.size} different openings`;
		},
	],
	[
		"a diagram's group titles are clear of its boxes on a phone",
		"/projects/aarthiqai",
		{ viewport: PHONE },
		async (page) => {
			await page.waitForSelector(".mermaid-diagram .cluster-label");
			await page.waitForTimeout(500);
			const covered = await page.evaluate(() => {
				const boxes = (selector) =>
					[...document.querySelectorAll(`.mermaid-diagram ${selector}`)]
						.map((item) => item.getBoundingClientRect())
						.filter((box) => box.width > 0);
				const nodes = boxes(".node");
				return boxes(".cluster-label").filter((title) =>
					nodes.some(
						(node) =>
							title.left < node.right &&
							title.right > node.left &&
							title.top < node.bottom - 1 &&
							title.bottom > node.top + 1
					)
				).length;
			});
			must(covered === 0, `${covered} covered`);
			return "none covered";
		},
	],
	[
		"headings go down one level at a time",
		"/",
		{},
		async (page) => {
			const paths = ["/", "/work", "/projects", "/blog", "/trove", "/watch"];
			paths.push("/publications", "/about", "/gear");
			for (const path of paths) {
				await page.goto(ORIGIN + path);
				const levels = await page
					.locator("main :is(h1, h2, h3, h4)")
					.evaluateAll((all) => all.map((item) => Number(item.tagName[1])));
				const jump = levels.findIndex(
					(level, index) => level > (levels[index - 1] ?? 0) + 1
				);
				must(
					jump === -1,
					`${path} goes h${levels[jump - 1]} to h${levels[jump]}`
				);
			}
			return `${paths.length} of ${paths.length} pages`;
		},
	],
	...[901, 1024, 1440].map((width) => [
		`outcomes share their lines at ${width}`,
		"/work/fpv-labs",
		{ viewport: { height: 900, width } },
		async (page) => {
			const outcomes = await page.locator(".outcomes li").evaluateAll((items) =>
				items.map((item) => {
					const range = document.createRange();
					range.selectNodeContents(item.querySelector(".outcome-metric"));
					const tops = [...range.getClientRects()].map(({ top }) =>
						Math.round(top)
					);
					return {
						caption: Math.round(
							item.querySelector(".outcome-label").getBoundingClientRect().top
						),
						lines: new Set(tops).size,
						row: tops[0],
					};
				})
			);
			must(
				outcomes.every(({ lines }) => lines === 1),
				"a figure takes two lines"
			);
			const rows = Map.groupBy(outcomes, (outcome) => outcome.row);
			for (const items of rows.values()) {
				const captions = new Set(items.map((item) => item.caption));
				must(captions.size === 1, `captions at ${[...captions].join(", ")}`);
				must(items.length % 2 === 0, `${items.length} in a row`);
			}
			return `${outcomes.length} figures, one line each`;
		},
	]),
	...[
		["/projects/umber", 390],
		["/projects/umber", 1440],
		["/brand", 390],
	].map(([path, width]) => [
		`the watch button is off the film, ${path} at ${width}`,
		path,
		{ viewport: { height: 900, width } },
		async (page) => {
			const covered = await page.evaluate(() => {
				const film = document
					.querySelector(".video-player video")
					.getBoundingClientRect();
				const button = [...document.querySelectorAll("main button")]
					.find((item) => item.textContent.includes("watch"))
					.getBoundingClientRect();
				const across =
					Math.min(film.right, button.right) - Math.max(film.left, button.left);
				const down =
					Math.min(film.bottom, button.bottom) - Math.max(film.top, button.top);
				return Math.max(0, across) * Math.max(0, down);
			});
			must(covered === 0, `it covers ${Math.round(covered)}px of the film`);
			await page.getByRole("button", { name: "watch" }).first().click();
			await page.waitForFunction(() => {
				const film = document.querySelector(".video-player video");
				return !(film.paused || film.muted);
			});
			return "clear, and it plays with sound";
		},
	]),
	[
		"light screens have clean corners",
		"/work/fpv-labs",
		{ colorScheme: "light", deviceScaleFactor: 2, reducedMotion: "reduce" },
		async (page) => {
			/* each corner of each light screen, read back from the screen itself:
			   nothing there may be darker than the screen's own hairline */
			const plates = page.locator(".case :is(.shots, .stage-screens) .plate");
			const count = await plates.count();
			let darkest = 255;
			for (let index = 0; index < count; index += 1) {
				await plates.nth(index).scrollIntoViewIfNeeded();
				await page.waitForTimeout(250);
				const { height, x, y } = await plates.nth(index).boundingBox();
				const corner = await page.screenshot({
					clip: { height: 8, width: 8, x: x - 1, y: y + height - 7 },
				});
				const low = await page.evaluate(async (data) => {
					const image = new Image();
					image.src = `data:image/png;base64,${data}`;
					await image.decode();
					const canvas = document.createElement("canvas");
					canvas.width = image.width;
					canvas.height = image.height;
					const context = canvas.getContext("2d");
					context.drawImage(image, 0, 0);
					const pixels = context.getImageData(
						0,
						0,
						image.width,
						image.height
					).data;
					let lowest = 255;
					for (let at = 0; at < pixels.length; at += 4) {
						lowest = Math.min(lowest, pixels[at + 1]);
					}
					return lowest;
				}, corner.toString("base64"));
				/* one screen is a dimmed one, dark in its own right */
				if (low > 0) {
					darkest = Math.min(darkest, low);
				}
			}
			must(count > 0, "no screens");
			must(darkest > 150, `a corner is as dark as ${darkest} of 255`);
			return `${count} screens, darkest ${darkest} of 255`;
		},
	],
	...[390, 1440].map((width) => [
		`brand's specs and files are ruled rows at ${width}`,
		"/brand",
		{ viewport: { height: 900, width } },
		async (page) => {
			const rows = await page.locator(".ledger > div").evaluateAll((all) =>
				all.map((row) => {
					const label = row.querySelector("dt").getBoundingClientRect();
					const value = row.querySelector("dd").getBoundingClientRect();
					return {
						apart: value.left - label.left > 80 || value.top - label.top > 16,
						ruled: getComputedStyle(row).borderBottomWidth !== "0px",
					};
				})
			);
			must(rows.length > 0, "no rows");
			must(
				rows.every((row) => row.apart && row.ruled),
				"labels and values run together"
			);
			return `${rows.length} rows`;
		},
	]),
	[
		"a project's row labels stand level with their text",
		"/projects/burrow",
		{},
		async (page) => {
			const drops = await page.evaluate(() => {
				const top = (element) => {
					const range = document.createRange();
					range.selectNodeContents(element);
					return range.getClientRects()[0].top;
				};
				/* a label over its text, as beside a picture, has no level to keep */
				return [...document.querySelectorAll(".case-story :is(h2, h3) + p")]
					.filter(
						(text) =>
							text.getBoundingClientRect().left >
							text.previousElementSibling.getBoundingClientRect().left + 40
					)
					.map((text) =>
						Math.round(top(text.previousElementSibling) - top(text))
					);
			});
			must(drops.length > 0, "no rows");
			must(
				drops.every((drop) => Math.abs(drop) <= 8),
				`labels sit ${drops.join(", ")}px off their text`
			);
			return `${drops.length} rows, off by ${drops.join(", ")}px`;
		},
	],
	...[1440, 1024, 390].map((width) => [
		`nothing lies on anything else at ${width}`,
		"/work/fpv-labs",
		{ reducedMotion: "reduce", viewport: { height: 900, width } },
		async (page) => {
			let pairs = 0;
			for (const path of ["/work/fpv-labs", "/projects/umber", "/gear"]) {
				await page.goto(ORIGIN + path);
				const found = await page.evaluate(overlaps);
				must(found.hits.length === 0, `${path}: ${found.hits.join("; ")}`);
				pairs += found.compared;
			}
			return `${pairs} pairs`;
		},
	]),
	...["classic", "strip"].map((layout) => [
		`the foot fills the page's width, ${layout}`,
		"/",
		{ layout, reducedMotion: "reduce" },
		async (page) => {
			const { left, right } = await page.evaluate(() => {
				const boxes = [...document.querySelector(".colophon").children]
					.filter(
						(child) => child.checkVisibility() && !child.matches(".colo-base")
					)
					.map((child) => child.getBoundingClientRect());
				return {
					left: Math.min(...boxes.map((box) => box.left)),
					right: Math.max(...boxes.map((box) => box.right)),
				};
			});
			must(left <= 121 && right >= 1319, `it stands from ${left} to ${right}`);
			return `${left} to ${right}`;
		},
	]),
	...["/projects/lumen", "/projects/aarthiqai"].map((path) => [
		`a heading and its list share a row, ${path}`,
		path,
		{},
		async (page) => {
			const gaps = await page.evaluate(() =>
				[...document.querySelectorAll(".case-story > :is(h2, h3) + ul")].map(
					(list) =>
						Math.round(
							list.getBoundingClientRect().top -
								list.previousElementSibling.getBoundingClientRect().top
						)
				)
			);
			must(gaps.length > 0, "no lists");
			must(
				gaps.every((gap) => Math.abs(gap) <= 2),
				`the list starts ${gaps.join(", ")}px off its heading`
			);
			return `${gaps.length} lists`;
		},
	]),
	...[
		[1200, 620],
		[1280, 720],
		[1440, 900],
	].map(([width, height]) => [
		`strip's panels fit a ${width} by ${height} window`,
		"/",
		{ layout: "strip", viewport: { height, width } },
		async (page) => {
			await page.waitForTimeout(900);
			const over = await page.evaluate(() => {
				/* everything written or shown in a panel, against the window: the
				   ride can't be scrolled down to what falls off it */
				const items = document.querySelectorAll(
					".sw-track .area-body :is(p, a, h2, li, img, button, span)"
				);
				return [...items]
					.filter(
						(item) =>
							item.checkVisibility({ visibilityProperty: true }) &&
							/* closed cards, words waiting to rise behind their mask and a
							   figure's rolling digits are not on show */
							!item.closest(".face-card, [data-strip-word], .odo, .sr-only") &&
							item.getBoundingClientRect().bottom > window.innerHeight
					)
					.map((item) => item.textContent.slice(0, 24) || item.className);
			});
			must(over.length === 0, `off the bottom: ${over.slice(0, 4).join("; ")}`);
			return "everything in view";
		},
	]),
	[
		"pressing watch hands the keyboard to the player",
		"/projects/umber",
		{},
		async (page) => {
			await page.getByRole("button", { name: "watch with sound" }).focus();
			await page.keyboard.press("Enter");
			await page.waitForTimeout(500);
			await page.keyboard.press("Space");
			await page.waitForTimeout(400);
			const paused = await page.evaluate(
				() => document.querySelector(".video-player video").paused
			);
			must(paused, "space did not pause the film");
			await page.keyboard.press("Tab");
			const inside = await page.evaluate(() =>
				Boolean(document.activeElement.closest(".video-player"))
			);
			must(inside, "tab left the player");
			return "space pauses, tab reaches the controls";
		},
	],
	...[901, 960, 1101, 1440].map((width) => [
		`the foot's columns stand apart at ${width}`,
		"/gear",
		{ viewport: { height: 900, width } },
		async (page) => {
			const least = await page.evaluate(() => {
				/* what's seen of a column: its text and its board, not its box */
				const seen = (column) => {
					const parts = [
						...column.querySelectorAll("a, p, h2, .wordmark, .game-board"),
					]
						.map((part) => {
							const range = document.createRange();
							range.selectNodeContents(part.querySelector(".mark") ?? part);
							return part.matches(".game-board")
								? part.getBoundingClientRect()
								: (range.getClientRects()[0] ?? null);
						})
						.filter(Boolean);
					return {
						bottom: Math.max(...parts.map((part) => part.bottom)),
						left: Math.min(...parts.map((part) => part.left)),
						right: Math.max(...parts.map((part) => part.right)),
						top: Math.min(...parts.map((part) => part.top)),
					};
				};
				const boxes = [
					...document.querySelectorAll(
						".colo-mark, .colo-index, .colo-elsewhere, .colo-game"
					),
				].map(seen);
				const gaps = boxes.flatMap((a, index) =>
					boxes
						.slice(index + 1)
						.filter((b) => b.top < a.bottom && a.top < b.bottom)
						.map((b) => Math.max(b.left - a.right, a.left - b.right))
				);
				return Math.round(Math.min(...gaps));
			});
			must(least >= 20, `${least}px between two columns`);
			return `${least}px or more`;
		},
	]),
	[
		"github's error state is designed",
		"/dev/states",
		{},
		async (page) => {
			/* the graph's data comes with the page, so a browser can't make it
			   fail: the states page renders the failure itself */
			const state = page.locator("section", {
				hasText: "github didn't answer",
			});
			await state.scrollIntoViewIfNeeded();
			await shot(page, "github-error");
			const text = await state.locator(".area-body").innerText();
			must(text.trim().length > 0, "an empty box");
			return text.replaceAll("\n", " ").slice(0, 90);
		},
	],
];

const wanted = process.env.ONLY?.split(",");
const queue = checks.filter(
	([name]) => !wanted || wanted.some((part) => name.includes(part))
);
if (queue.length === 0) {
	throw new Error(`ONLY matches no check: ${process.env.ONLY}`);
}
await Promise.all(
	Array.from({ length: 4 }, async () => {
		for (let next = queue.shift(); next; next = queue.shift()) {
			await check(...next);
		}
	})
);
await browser.close();
for (const { detail, name, ok } of results) {
	process.stdout.write(`${ok ? "pass" : "FAIL"}  ${name}: ${detail}\n`);
}
const failed = results.filter(({ ok }) => !ok).length;
process.stdout.write(`${failed} failing of ${results.length} checks\n`);
process.exitCode = failed ? 1 : 0;
