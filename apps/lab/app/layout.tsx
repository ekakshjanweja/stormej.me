import type { Metadata, Viewport } from "next";
import { SoundEffects } from "@/components/sfx";
import { fontVariables } from "@/lib/fonts";
import { DARK_GATE } from "@/lib/theme";
import { Shell } from "./_components/shell";
import "@stormej/design/tokens.css";
import "@stormej/design/site.css";
import "./strip.css";
import "./pages.css";
import "./reading.css";
import "./home-more.css";
import "./micro.css";
import "./themes.css";
import "./type.css";
import "./images.css";
import "./area.css";

export const metadata: Metadata = {
	description:
		"early-stage engineer building products from idea to production. the portfolio, run sideways.",
	robots: { follow: false, index: false },
	title: "ekaksh janweja",
};

export const viewport: Viewport = {
	themeColor: [
		{ color: "#f8f5f0", media: "(prefers-color-scheme: light)" }, // check-design-ignore: --paper, light
		{ color: "#000000", media: "(prefers-color-scheme: dark)" }, // check-design-ignore: --paper, dark
	],
};

/* runs before first paint, so a repeat visit (or reduced motion) never
   flashes the preloader */
const PRELOADER_GATE = `try{if(sessionStorage.getItem("strip:preloader-seen")!==null||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.preloaderSeen=""}}catch(e){}`;

export default function StripLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html className={fontVariables} lang="en" suppressHydrationWarning>
			<head>
				<noscript>
					<style>
						{
							".progressive-full{opacity:1!important}.progressive-preview{display:none}"
						}
					</style>
				</noscript>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed, inline gate that has to run before paint
					dangerouslySetInnerHTML={{
						__html: `${DARK_GATE}${PRELOADER_GATE}`,
					}}
				/>
			</head>
			<body>
				<SoundEffects theme="strip">
					<Shell>{children}</Shell>
				</SoundEffects>
			</body>
		</html>
	);
}
