import type { Metadata, Viewport } from "next";
import { SoundEffects } from "@/components/sfx";
import { fontVariables } from "@/lib/fonts";
import { DARK_GATE } from "@/lib/theme";
import { Shell } from "./strip/_components/shell";
import { LOOK_GATE } from "./strip/_lib/themes";
import "@stormej/design/tokens.css";
import "@stormej/design/site.css";
import "./strip/strip.css";
import "./strip/pages.css";
import "./strip/reading.css";
import "./strip/home-more.css";
import "./strip/micro.css";
import "./strip/themes.css";
import "./strip/texture.css";
import "./strip/type.css";
import "./strip/images.css";
import "./strip/area.css";

export const metadata: Metadata = {
	description:
		"early-stage engineer building products from idea to production. an experiment: a portfolio that runs sideways.",
	robots: { follow: false, index: false },
	title: "ekaksh janweja · strip",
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
						__html: `${DARK_GATE}${LOOK_GATE}${PRELOADER_GATE}`,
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
