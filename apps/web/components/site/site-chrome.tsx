import { RootProvider } from "fumadocs-ui/provider/tanstack";
import { Colophon } from "@/components/site/colophon";
import { DrawOn } from "@/components/site/draw-on";
import { InterfaceSound } from "@/components/site/interface-sound";
import { PressFeedback } from "@/components/site/press-feedback";
import { SiteHeader } from "@/components/site/site-header";
import { RealtimeProvider } from "@/lib/providers/realtime-provider";

/** the classic layout's frame: header and footer. its stylesheet
    (styles/site.css) is linked by the routes that wear it; strip (strip/)
    has its own frame and stylesheet */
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
						<main className="site-main" id="main-content" tabIndex={-1}>
							{children}
						</main>
						<Colophon />
						{/* every route's strokes draw on as they arrive */}
						<DrawOn />
						<PressFeedback />
						<InterfaceSound />
					</div>
				</RealtimeProvider>
			</RootProvider>
		</>
	);
}
