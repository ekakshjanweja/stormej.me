import type { Metadata } from "next";
import { DrawOn } from "@/components/site/draw-on";
import { SoundEffects } from "@/components/strip/sfx";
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

/* strip, the sideways layout of the home. proxy.ts serves it at / for a
   visitor who chose it; it never loads the classic layout's css, and its
   links to the rest of the site are plain anchors, so the two never share
   a document */

export const metadata: Metadata = {
	description:
		"founding engineer building products from idea to production. the portfolio, run sideways.",
	robots: { follow: false, index: false },
	title: { absolute: "ekaksh janweja" },
};

export default function StripLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<>
			<noscript>
				<style>
					{
						".progressive-full{opacity:1!important}.progressive-preview{display:none}"
					}
				</style>
			</noscript>
			<SoundEffects theme="strip">
				<Shell>{children}</Shell>
			</SoundEffects>
			{/* the same markers as the classic layout, drawn on as they arrive */}
			<DrawOn />
		</>
	);
}
