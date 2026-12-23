"use client";

import { useTheme } from "next-themes";
import { useCallback, useEffect, useId, useRef, useState } from "react";

/** soft corners and hairline strokes, like the rest of the site */
const DIAGRAM_CSS = `
	margin: 1.5rem auto 0;
	.node rect, .node polygon, .node circle { stroke-width: 1px; }
	.node rect { rx: 8px; ry: 8px; }
	.edgeLabel, .edgeLabel p { font-size: 12px; }
`;

/** mermaid pins each svg's natural width as an inline max-width */
const NATURAL_WIDTH = /max-width:\s*([\d.]+)px/;
/**
 * the smallest a diagram may shrink to, its 14px labels still over 11px.
 * one that is wider even then scrolls sideways, and says so
 */
const MIN_SCALE = 0.8;
const PHONE = "(max-width: 640px)";
/* a phone's diagrams are packed tighter, so most fit without shrinking far */
const ROOMY = { nodeSpacing: 50, padding: 14, rankSpacing: 50 };
const TIGHT = {
	nodeSpacing: 10,
	padding: 6,
	rankSpacing: 36,
	/* the padding is what kept a group's title off its first box */
	subGraphTitleMargin: { bottom: 12, top: 4 },
};

/** mermaid only reads hex and rgb, and the tokens are oklch, so each one
    is painted once on a 1px canvas and read back as rgb */
function toRgb(colour: string, context: CanvasRenderingContext2D | null) {
	if (!(context && colour)) {
		return colour;
	}
	context.clearRect(0, 0, 1, 1);
	context.fillStyle = colour;
	context.fillRect(0, 0, 1, 1);
	const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
	return `rgb(${r}, ${g}, ${b})`;
}

/** the diagram's colours come from the site's own tokens, light or dark */
function siteThemeVariables(area: string) {
	const tokens = getComputedStyle(document.documentElement);
	const canvas = document.createElement("canvas");
	canvas.width = 1;
	canvas.height = 1;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	const token = (name: string) =>
		toRgb(tokens.getPropertyValue(name).trim(), context);
	const background = token("--background");
	/* the boxes are the area's mat, so a diagram belongs to its page */
	const card = toRgb(
		`color-mix(in oklab, ${area || token("--card")} 26%, ${background})`,
		context
	);
	const foreground = token("--foreground");
	const muted = token("--muted-foreground");
	return {
		background,
		clusterBkg: background,
		clusterBorder: token("--border"),
		edgeLabelBackground: background,
		fontSize: "14px",
		lineColor: muted,
		mainBkg: card,
		nodeBorder: muted,
		/* notes would otherwise be mermaid's sticky-note yellow */
		noteBkgColor: card,
		noteBorderColor: token("--border"),
		noteTextColor: foreground,
		primaryBorderColor: muted,
		primaryColor: card,
		primaryTextColor: foreground,
		secondaryColor: card,
		tertiaryColor: background,
		textColor: foreground,
	};
}

export function Mermaid({ chart }: { chart: string }) {
	const id = useId().replace(/:/g, "");
	const { resolvedTheme } = useTheme();
	const [svg, setSvg] = useState<string>("");
	/** null until the screen is known: mermaid keeps one config for the whole
	    page, so a first render at the wrong size would race the right one */
	const [phone, setPhone] = useState<boolean | null>(null);
	/** part of the diagram is past the box's right edge */
	const [more, setMore] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const boxRef = useRef<HTMLDivElement>(null);
	const bindRef = useRef<((el: Element) => void) | null>(null);

	const renders = useRef(0);

	useEffect(() => {
		const query = window.matchMedia(PHONE);
		const update = () => setPhone(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	const measure = useCallback(() => {
		const box = boxRef.current;
		if (box) {
			setMore(box.scrollLeft + box.clientWidth < box.scrollWidth - 1);
		}
	}, []);

	useEffect(() => {
		const box = boxRef.current;
		if (!(svg && box)) {
			return;
		}
		bindRef.current?.(box);
		const observer = new ResizeObserver(measure);
		observer.observe(box);
		return () => observer.disconnect();
	}, [measure, svg]);

	useEffect(() => {
		if (phone === null) {
			return;
		}
		let cancelled = false;
		/* a theme change can start a render while one is still measuring;
		   mermaid measures in a scratch element named after the id, so each
		   render gets its own */
		renders.current += 1;
		const renderId = `${id}-${renders.current}`;
		(async () => {
			const { default: mermaid } = await import("mermaid");
			mermaid.initialize({
				darkMode: resolvedTheme === "dark",
				flowchart: { curve: "basis", ...(phone ? TIGHT : ROOMY) },
				// measure labels with the page's real font, or they get clipped
				fontFamily: getComputedStyle(document.body).fontFamily,
				securityLevel: "loose",
				// one row of participant boxes, not a second copy at the bottom
				sequence: { mirrorActors: false },
				startOnLoad: false,
				theme: "base",
				themeCSS: DIAGRAM_CSS,
				themeVariables: siteThemeVariables(
					rootRef.current
						? getComputedStyle(rootRef.current).getPropertyValue("--c").trim()
						: ""
				),
			});
			const result = await mermaid.render(
				renderId,
				chart.replaceAll("\\n", "\n")
			);
			if (cancelled) {
				return;
			}
			bindRef.current = result.bindFunctions ?? null;
			setSvg(
				result.svg.replace(
					NATURAL_WIDTH,
					(rule, width) =>
						`${rule}; min-width: ${Math.round(Number(width) * MIN_SCALE)}px`
				)
			);
		})();
		return () => {
			cancelled = true;
		};
	}, [chart, phone, resolvedTheme, id]);

	return (
		<div
			className="diagram"
			data-more={more ? "" : undefined}
			hidden={!svg}
			ref={rootRef}
		>
			<div
				className="mermaid-diagram overflow-x-auto text-foreground [&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-full"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: mermaid renders the svg itself; there is no react tree to mount
				dangerouslySetInnerHTML={{ __html: svg }}
				onScroll={measure}
				ref={boxRef}
			/>
			<p aria-hidden="true" className="diagram-more">
				more this way →
			</p>
		</div>
	);
}
