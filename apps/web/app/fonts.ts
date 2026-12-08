import {
	Geist,
	Geist_Mono,
	Instrument_Serif,
	Inter_Tight,
} from "next/font/google";

/* the site's faces, under the variable names packages/design/tokens.css
   reads. the lab loads the same four (apps/lab/lib/fonts.ts) */

/* reading: body, rows, controls */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

/* code, figures, timestamps */
const geistMono = Geist_Mono({
	subsets: ["latin"],
	variable: "--font-geist-mono",
});

/* the display: the name and page heads, heavy and tight */
const interTight = Inter_Tight({
	subsets: ["latin"],
	variable: "--font-inter-tight",
	weight: ["600", "800", "900"],
});

/* the written voice: whole section labels and ledes */
const instrumentSerif = Instrument_Serif({
	style: ["italic", "normal"],
	subsets: ["latin"],
	variable: "--font-instrument-serif",
	weight: ["400"],
});

export const fontVariables = [geist, geistMono, interTight, instrumentSerif]
	.map((font) => font.variable)
	.join(" ");
