import { Fragment_Mono, Schibsted_Grotesk } from "next/font/google";
import localFont from "next/font/local";

/* the three faces of the highlighter language, the same as apps/web
   (app/fonts.ts): erode for statements and headings, schibsted grotesk for
   reading, fragment mono for labels and figures. erode is a fontshare face,
   so its files live in packages/design/fonts */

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

const schibsted = Schibsted_Grotesk({
	subsets: ["latin"],
	variable: "--font-schibsted",
	weight: ["400", "500"],
});

const fragment = Fragment_Mono({
	subsets: ["latin"],
	variable: "--font-fragment",
	weight: "400",
});

/** put on <html> in every root layout */
export const fontVariables = [erode, schibsted, fragment]
	.map((font) => font.variable)
	.join(" ");
