import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { SITE_TAGLINE } from "../../lib/schema";

/* run at build time by scripts/og.tsx, which writes each card to
   public/og as a png.

   one share card in the highlighter language: warm paper, the unchanged
   logo tile, the headline in erode, and the area's marker ink under its
   label. satori can't read css variables, so the light tokens are written
   out here as hex (packages/design/tokens.css, :root) */

export type OgKind = "home" | "blog" | "projects" | "gear" | "work" | "trove";

const PAPER = "#fbfaf7";
const INK = "#191816";
const INK_2 = "#4e4c46";
const RULE = "#e6e3dc";

const INKS: Record<Exclude<OgKind, "home">, string> = {
	blog: "#d2f470",
	gear: "#c2bfb8",
	projects: "#dcb8f2",
	trove: "#f6d53c",
	work: "#9bd3ff",
};

/** the home card has none: the wordmark over it already says whose site it is */
const LABEL: Record<OgKind, string | null> = {
	blog: "blog",
	gear: "gear",
	home: null,
	projects: "projects",
	trove: "trove",
	work: "work",
};

/* erode is a fontshare face; satori reads ttf, not the woff2 the site ships */
const ERODE_TTF =
	"https://cdn.fontshare.com/wf/6F76RMHFNUMAWUR6FGCXVQGFZMKZHHLB/F5HOKHQFYHQHSI7YYDIPL5ZJMWQYM6CT/SMFAKKZYPUS6JMKLX3YWBR33XTVQTN5D.ttf";
const FONT_SRC = /src: url\((.+?)\) format\('(opentype|truetype)'\)/;
const OWN_NAME = /^ekaksh\s+janweja$/i;

const SHORT = 28;
const LONG = 56;

function headlineSize(headline: string) {
	if (headline.length > LONG) {
		return 64;
	}
	if (headline.length > SHORT) {
		return 84;
	}
	return 112;
}

async function fetchFont(url: string) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`font ${url} answered ${response.status}`);
	}
	return await response.arrayBuffer();
}

async function googleFont(family: string, text: string) {
	const css = await (
		await fetch(
			`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`
		)
	).text();
	const resource = css.match(FONT_SRC);
	if (!resource?.[1]) {
		throw new Error(`no font file for ${family}`);
	}
	return await fetchFont(resource[1]);
}

async function logo() {
	const file = await readFile(
		join(import.meta.dirname, "../../public/stormej.png")
	);
	return `data:image/png;base64,${file.toString("base64")}`;
}

export interface OgFonts {
	display: ArrayBuffer;
	logo: string;
	mono: ArrayBuffer;
}

/** the fonts and logo every card shares, fetched once per run. google
    subsets fragment mono to the text given, so the caller passes every
    character any card will set in it */
export async function loadOgAssets(
	monoText: string,
	displayText: string
): Promise<OgFonts> {
	const [display, mono, src] = await Promise.all([
		/* a failed erode fetch falls back to schibsted, never a broken card */
		fetchFont(ERODE_TTF).catch(() =>
			googleFont("Schibsted+Grotesk", displayText)
		),
		googleFont("Fragment+Mono", monoText),
		logo(),
	]);
	return { display, logo: src, mono };
}

export interface RenderOgOptions {
	kind: OgKind;
	meta?: string | null;
	title?: string | null;
}

/** the headline and the mono line a card sets, for loadOgAssets' subsets */
export function cardText({ kind, meta, title }: RenderOgOptions) {
	const headline = title?.trim() || "ekaksh janweja";
	let line = meta?.trim() || null;
	if (kind === "home" && OWN_NAME.test(headline) && !line) {
		line = SITE_TAGLINE;
	}
	return { headline, label: LABEL[kind], line };
}

/** one card as png bytes, 1200 by 630 */
export async function renderOg(
	options: RenderOgOptions,
	assets: OgFonts
): Promise<Buffer> {
	const { kind } = options;
	const { headline, label, line } = cardText(options);
	const { display, mono, logo: src } = assets;

	const svg = await satori(
		<div
			style={{
				backgroundColor: PAPER,
				/* satori lays out content-box; the padding sits inside the card */
				boxSizing: "border-box",
				color: INK,
				display: "flex",
				flexDirection: "column",
				fontFamily: "Fragment Mono",
				height: 630,
				justifyContent: "space-between",
				padding: "64px 80px",
				position: "relative",
				width: 1200,
			}}
		>
			<div style={{ alignItems: "center", display: "flex", gap: 18 }}>
				{/* biome-ignore lint/performance/noImgElement: satori renders plain img */}
				<img alt="" height={52} src={src} width={52} />
				<span style={{ fontFamily: "Erode", fontSize: 36 }}>stormej</span>
			</div>

			<div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
				{kind === "home" ? null : (
					<div style={{ display: "flex" }}>
						<span
							style={{
								backgroundColor: INKS[kind],
								borderRadius: "4px 10px 6px 12px",
								display: "flex",
								fontSize: 26,
								padding: "4px 14px",
								transform: "rotate(-1.1deg) skewX(-7deg)",
							}}
						>
							{/* the stroke is skewed like a marker swipe; the type stays upright */}
							<span
								style={{
									display: "flex",
									transform: "skewX(7deg) rotate(1.1deg)",
								}}
							>
								{label}
							</span>
						</span>
					</div>
				)}
				<div
					style={{
						display: "flex",
						fontFamily: "Erode",
						fontSize: headlineSize(headline),
						letterSpacing: "-0.03em",
						lineHeight: 1.04,
						maxWidth: 980,
					}}
				>
					{headline}
				</div>
				{line ? (
					<div
						style={{
							borderTop: `2px solid ${RULE}`,
							color: INK_2,
							display: "flex",
							fontSize: 24,
							maxWidth: 980,
							paddingTop: 20,
						}}
					>
						{line}
					</div>
				) : null}
			</div>
		</div>,
		{
			fonts: [
				{ data: display, name: "Erode", style: "normal", weight: 400 },
				{ data: mono, name: "Fragment Mono", style: "normal", weight: 400 },
			],
			height: 630,
			width: 1200,
		}
	);
	return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } })
		.render()
		.asPng();
}
