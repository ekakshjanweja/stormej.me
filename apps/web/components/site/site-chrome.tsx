import "@/app/globals.css";
import { RootProvider } from "fumadocs-ui/provider/next";
import { Colophon } from "@/components/site/colophon";
import { DrawOn } from "@/components/site/draw-on";
import { HoverSound } from "@/components/site/hover-sound";
import { PressFeedback } from "@/components/site/press-feedback";
import { SiteHeader } from "@/components/site/site-header";
import { ThumbIndex } from "@/components/site/thumb-index";
import { RealtimeProvider } from "@/lib/providers/realtime-provider";

/** the classic layout's frame: header, footer and the site's own css.
    strip (app/(strip)) has its own, so this sits under (home) and the 404
    rather than in the root layout */
export function SiteChrome({ children }: { children: React.ReactNode }) {
	return (
		<>
			<a className="skip" href="#main-content">
				skip to content
			</a>
			{/* the site has its own search (finder.tsx); fumadocs' would answer ⌘k too */}
			<RootProvider search={{ enabled: false }} theme={{ enabled: false }}>
				<RealtimeProvider>
					<div className="site">
						<SiteHeader />
						{/* fixed to the page edge; after the header in tab order */}
						<ThumbIndex />
						<main className="site-main" id="main-content" tabIndex={-1}>
							{children}
						</main>
						<Colophon />
						{/* every route's strokes draw on as they arrive */}
						<DrawOn />
						<PressFeedback />
						<HoverSound />
					</div>
				</RealtimeProvider>
			</RootProvider>
		</>
	);
}
