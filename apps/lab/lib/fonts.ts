import { Fragment_Mono } from "next/font/google";
import localFont from "next/font/local";

/* the three faces of the highlighter language, the same in apps/web
   (app/fonts.ts): erode for statements and headings, stormej sans for
   reading, fragment mono for labels and figures. erode is a fontshare face
   and stormej sans is the brand's own text face (brand/font on feat/brand,
   ofl, fitted on inter tight), so their files live in packages/design/fonts */

const erode = localFont({
	adjustFontFallback: "Times New Roman",
	src: [
		{
			path: "../../../packages/design/fonts/Erode-Regular.woff2",
			style: "normal",
			weight: "400",
		},
		{
			path: "../../../packages/design/fonts/Erode-Italic.woff2",
			style: "italic",
			weight: "400",
		},
		{
			path: "../../../packages/design/fonts/Erode-Medium.woff2",
			style: "normal",
			weight: "500",
		},
	],
	variable: "--font-erode",
});

const stormejSans = localFont({
	adjustFontFallback: "Arial",
	src: [
		{
			path: "../../../packages/design/fonts/StormejSans-Regular.woff2",
			style: "normal",
			weight: "400",
		},
		{
			path: "../../../packages/design/fonts/StormejSans-Medium.woff2",
			style: "normal",
			weight: "500",
		},
	],
	variable: "--font-stormej",
});

const fragment = Fragment_Mono({
	subsets: ["latin"],
	variable: "--font-fragment",
	weight: "400",
});

/** put on <html> in every root layout */
export const fontVariables = [erode, stormejSans, fragment]
	.map((font) => font.variable)
	.join(" ");
