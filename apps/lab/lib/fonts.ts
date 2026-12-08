import {
	Geist,
	Geist_Mono,
	Instrument_Serif,
	Inter_Tight,
} from "next/font/google";

/* the same four faces as stormej.me (apps/web/app/fonts.ts), under the
   variable names packages/design/tokens.css reads */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({
	subsets: ["latin"],
	variable: "--font-geist-mono",
});
const interTight = Inter_Tight({
	style: ["normal", "italic"],
	subsets: ["latin"],
	variable: "--font-inter-tight",
	weight: ["600", "800", "900"],
});
const instrumentSerif = Instrument_Serif({
	style: ["italic", "normal"],
	subsets: ["latin"],
	variable: "--font-instrument-serif",
	weight: "400",
});

/** put on <html> in every root layout */
export const fontVariables = [geist, geistMono, interTight, instrumentSerif]
	.map((font) => font.variable)
	.join(" ");
