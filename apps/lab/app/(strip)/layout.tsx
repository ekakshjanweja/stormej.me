import { THEME_GATE as MODE_GATE } from "@stormej/design/nav";
import type { Metadata, Viewport } from "next";
import { SoundEffects } from "@/components/sfx";
import { fontVariables } from "@/lib/fonts";
import { Shell } from "./strip/_components/shell";
import { THEME_GATE } from "./strip/_lib/themes";
import "@stormej/design/tokens.css";
import "@stormej/design/base.css";
import "./strip/strip.css";
import "./strip/blend.css";
import "./strip/pages.css";
import "./strip/reading.css";
import "./strip/home-more.css";
import "./strip/micro.css";
import "./strip/themes.css";
import "./strip/texture.css";
import "./strip/type.css";
import "./strip/images.css";
import "./strip/activity.css";

export const metadata: Metadata = {
	description:
		"early-stage engineer building products from idea to production. an experiment: a portfolio that runs sideways.",
	robots: { follow: false, index: false },
	title: "ekaksh janweja · strip",
};

export const viewport: Viewport = {
	themeColor: [
		{ color: "#f1f3ee", media: "(prefers-color-scheme: light)" }, // check-design-ignore: the theme-color meta can't read css variables; matches --color-paper
		{ color: "#0d100c", media: "(prefers-color-scheme: dark)" }, // check-design-ignore: the theme-color meta can't read css variables; matches --color-paper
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
						__html: `${MODE_GATE}${THEME_GATE}${PRELOADER_GATE}`,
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
