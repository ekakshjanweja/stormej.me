/** biome-ignore-all lint/performance/noAwaitInLoops: one browser, each view measured in turn so they never compete */
/* layout parity: how far strip's home drifts from the classic home's
   styling. renders both layouts (light and dark, desktop and phone) and
   prints one number, lower is better, 0 is the same language:
     roles     a property that differs between the same element in each
               layout (statement, lede, buttons, links, area tags, titles,
               notes, the heading marker)
     offscale  a text style (family, size, letter-spacing) strip sets that
               the classic site never does
   usage: bun scripts/layout-parity.mjs [origin] (default localhost:3200)
   needs a browser at $PARITY_BROWSER (default /usr/bin/brave) and
   playwright at $PARITY_PLAYWRIGHT */
const ORIGIN = process.argv[2] ?? "http://localhost:3200";
const BROWSER = process.env.PARITY_BROWSER ?? "/usr/bin/brave";
/* playwright isn't a dependency of the site: point PARITY_PLAYWRIGHT at
   any installed copy's index.mjs */
const { chromium } = await import(
	process.env.PARITY_PLAYWRIGHT ?? "playwright"
);

const TYPE = [
	"fontFamily",
	"fontSize",
	"fontWeight",
	"letterSpacing",
	"lineHeight",
	"color",
];
const MARK = [
	"backgroundImage",
	"backgroundSize",
	"backgroundPosition",
	"color",
	"paddingLeft",
	"whiteSpace",
];
/* [name, classic selector, strip selector, props, pseudo props] */
const ROLES = [
	[
		"body",
		"body",
		"body",
		["backgroundColor", "color", "fontFamily", "fontSize"],
	],
	["statement", "main h1.statement", "main h1.statement", TYPE],
	["lede", "main p.lede", "main p.lede", TYPE],
	[
		"solid button",
		"main .btn-solid",
		"main .btn-solid",
		[
			...TYPE,
			"borderRadius",
			"paddingTop",
			"paddingLeft",
			"height",
			"backgroundColor",
		],
	],
	[
		"text link",
		"main .hero .ln",
		"main .ln",
		[
			...TYPE,
			"textDecorationThickness",
			"textDecorationColor",
			"textUnderlineOffset",
		],
	],
	[
		"area tag",
		"main .mark",
		"main .mark",
		["fontFamily", "fontSize", "paddingLeft", "color"],
		["borderRadius", "transform"],
	],
	["area title", "main h2.area-title", "main h2.area-title", TYPE],
	["note", "main p.note", "main p.note", TYPE],
	[
		"project name",
		"main .feature-name",
		"main .hm-build-name",
		["fontFamily", "fontWeight", "color"],
	],
	["project marker", "main .feature-name .hl", "main .hm-build-name .hl", MARK],
	[
		"word marker",
		"main .feature-name .hl",
		"main .s-word-mask > span",
		MARK,
		null,
		true,
	],
];

const VIEWS = [
	["desktop", 1440, 900],
	["phone", 390, 844],
];
const THEMES = ["light", "dark"];

let errors = 0;
let compared = 0;
let roleDiffs = 0;
const details = [];

const open = async (chrome, layout, [, width, height], theme) => {
	const context = await chrome.newContext({
		colorScheme: theme,
		reducedMotion: "reduce",
		viewport: { height, width },
	});
	await context.addInitScript((t) => {
		localStorage.setItem("stormej.theme", t);
	}, theme);
	const page = await context.newPage();
	const url = layout === "strip" ? "/?layout=strip" : "/?layout=classic";
	await page.goto(ORIGIN + url, { timeout: 60_000, waitUntil: "load" });
	await page.waitForTimeout(1500);
	/* the marker draws on as it arrives; reduced motion shows it at once,
	   and .in settles any that wait for a scroll */
	await page.evaluate(() => {
		for (const el of document.querySelectorAll(".hl, .draw")) {
			el.classList.add("in");
		}
	});
	return { context, page };
};

const read = (page, selector, props, pseudo) =>
	page.evaluate(
		({ selector: sel, props: names, pseudo: after }) => {
			const el = document.querySelector(sel);
			if (!el) {
				return null;
			}
			const cs = getComputedStyle(el);
			const out = {};
			for (const p of names) {
				/* a marker wears its own area's colour; compare its shape */
				/* padding is set in em, so it is read in em: the name's size is
				   a separate role */
				if (p === "paddingLeft") {
					out[p] =
						`${(Number.parseFloat(cs[p]) / Number.parseFloat(cs.fontSize)).toFixed(3)}em`;
					continue;
				}
				out[p] =
					p === "backgroundImage"
						? cs[p].replace(/rgba?\([^)]*\)/g, (c) =>
								c.endsWith(", 0)") ? "clear" : "ink"
							)
						: cs[p];
			}
			if (after) {
				const before = getComputedStyle(el, "::before");
				for (const p of after) {
					out[`::before ${p}`] = before[p];
				}
			}
			return out;
		},
		{ props, pseudo, selector }
	);

/* every visible text style in main, as family|size|letter-spacing */
const styles = (page) =>
	page.evaluate(() => {
		const found = new Set();
		for (const el of document.querySelectorAll("main *")) {
			if (
				!el.checkVisibility?.({
					opacityProperty: true,
					visibilityProperty: true,
				})
			) {
				continue;
			}
			const own = [...el.childNodes].some(
				(n) => n.nodeType === 3 && n.textContent.trim()
			);
			if (!own) {
				continue;
			}
			const cs = getComputedStyle(el);
			found.add(
				`${cs.fontFamily.split(",")[0]}|${cs.fontSize}|${cs.letterSpacing}`
			);
		}
		return [...found];
	});

const browser = await chromium.launch({ executablePath: BROWSER });
const classicStyles = new Set();
const stripStyles = new Map();
for (const view of VIEWS) {
	for (const theme of THEMES) {
		const classic = await open(browser, "classic", view, theme);
		const strip = await open(browser, "strip", view, theme);
		for (const s of await styles(classic.page)) {
			classicStyles.add(s);
		}
		for (const s of await styles(strip.page)) {
			stripStyles.set(s, view[0]);
		}
		/* the classic site's other lists widen its scale */
		for (const path of ["/work", "/projects", "/blog"]) {
			await classic.page.goto(ORIGIN + path, { waitUntil: "load" });
			for (const s of await styles(classic.page)) {
				classicStyles.add(s);
			}
		}
		await classic.page.goto(`${ORIGIN}/?layout=classic`, { waitUntil: "load" });
		await classic.page.waitForTimeout(800);
		await classic.page.evaluate(() => {
			for (const el of document.querySelectorAll(".hl, .draw")) {
				el.classList.add("in");
			}
		});
		for (const [name, cSel, sSel, props, pseudo, hover] of ROLES) {
			if (hover && view[0] !== "desktop") {
				continue;
			}
			const a = await read(classic.page, cSel, props, pseudo, false);
			if (!a) {
				errors += 1;
				details.push(`ERROR ${view[0]}/${theme} classic has no ${cSel}`);
				continue;
			}
			if (hover) {
				await strip.page.hover(sSel).catch(() => undefined);
				await strip.page.waitForTimeout(400);
			}
			const b = await read(strip.page, sSel, props, pseudo, hover);
			for (const key of Object.keys(a)) {
				compared += 1;
				const bv = b ? b[key] : "(missing)";
				if (a[key] !== bv) {
					roleDiffs += 1;
					details.push(`${view[0]}/${theme} ${name} ${key}: ${a[key]} ≠ ${bv}`);
				}
			}
		}
		await classic.context.close();
		await strip.context.close();
	}
}
await browser.close();

const offscale = [...stripStyles.keys()].filter((s) => !classicStyles.has(s));
for (const s of offscale) {
	details.push(`offscale ${s} (${stripStyles.get(s)})`);
}
console.log(details.join("\n"));
console.log(
	`\ncompared ${compared} properties, ${stripStyles.size} strip text styles; errors ${errors}`
);
console.log(`roles ${roleDiffs} offscale ${offscale.length}`);
console.log(`PARITY ${roleDiffs + offscale.length}`);
