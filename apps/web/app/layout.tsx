import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RootProvider } from "fumadocs-ui/provider/next";
import { Colophon } from "@/components/site/colophon";
import { DrawOn } from "@/components/site/draw-on";
import { HoverSound } from "@/components/site/hover-sound";
import { PressFeedback } from "@/components/site/press-feedback";
import { SiteHeader } from "@/components/site/site-header";
import { ThumbIndex } from "@/components/site/thumb-index";
import { PostHogProvider } from "@/lib/providers/posthog-provider";
import { RealtimeProvider } from "@/lib/providers/realtime-provider";
import { ThemeProvider } from "@/lib/providers/theme-provider";
import { buildWebSiteSchema, jsonLd, SITE_TAGLINE } from "@/lib/schema";
import { colorsCss, DEFAULT_COLORS, sameColors } from "@/lib/site-colors";
import { getSiteColors } from "@/lib/site-colors.server";
import { TINT_GATE } from "@/lib/tint";
import { fontVariables } from "./fonts";

export const metadata: Metadata = {
	applicationName: "stormej.me",
	authors: [
		{
			name: "ekaksh janweja",
			url: "https://stormej.me",
		},
	],
	category: "technology",
	description: SITE_TAGLINE,
	keywords: [
		"ekaksh janweja",
		"stormej",
		"flutter developer",
		"flutter developer india",
		"dart developer",
		"mobile app developer",
		"mobile app developer india",
		"ios developer",
		"android developer",
		"backend developer",
		"typescript developer",
		"riverpod",
		"firebase developer",
		"resumable upload",
		"react native developer",
		"arkit developer",
		"mobile ar developer",
		"new delhi developer",
		"software engineer",
	],
	metadataBase: new URL("https://www.stormej.me"),
	openGraph: {
		description: SITE_TAGLINE,
		images: [
			{
				alt: `ekaksh janweja — ${SITE_TAGLINE}`,
				height: 630,
				url: "https://www.stormej.me/og/home",
				width: 1200,
			},
		],
		locale: "en_us",
		siteName: "ekaksh janweja",
		title: "ekaksh janweja",
		type: "website",
		url: "https://www.stormej.me",
	},
	robots: {
		follow: true,
		index: true,
		"max-image-preview": "large",
		"max-snippet": -1,
		"max-video-preview": -1,
	},
	title: {
		default: "ekaksh janweja - mobile engineer",
		template: "%s - ekaksh janweja",
	},
	twitter: {
		card: "summary_large_image",
		creator: "@ekaksh_janweja",
		description: SITE_TAGLINE,
		title: "ekaksh janweja",
	},
};

export const viewport: Viewport = {
	themeColor: [
		// the browser chrome reads a literal: these are --paper in each theme
		{ color: "#f8f5f0", media: "(prefers-color-scheme: light)" }, // check-design-ignore: --paper, light
		{ color: "#000000", media: "(prefers-color-scheme: dark)" }, // check-design-ignore: --paper, dark
	],
};

/* marks the page as scripted before the first paint, so the marker strokes
   that draw on as each area arrives start undrawn only when a script will
   draw them */
const JS_GATE = `document.documentElement.classList.add("js")`;

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const colors = await getSiteColors();

	return (
		<html className={fontVariables} lang="en" suppressHydrationWarning>
			<body suppressHydrationWarning>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed one-line gate, no user input
					dangerouslySetInnerHTML={{ __html: JS_GATE }}
				/>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed one-line gate: the saved tint, before the first paint
					dangerouslySetInnerHTML={{ __html: TINT_GATE }}
				/>
				<style
					// biome-ignore lint/security/noDangerouslySetInnerHtml: generated from validated #rrggbb colours only (lib/site-colors.ts)
					dangerouslySetInnerHTML={{
						__html: sameColors(colors, DEFAULT_COLORS) ? "" : colorsCss(colors),
					}}
					id="site-colors"
				/>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd(); next has no other way to emit structured data
					dangerouslySetInnerHTML={{ __html: jsonLd(buildWebSiteSchema()) }}
					type="application/ld+json"
				/>
				<PostHogProvider>
					<ThemeProvider
						attribute="class"
						defaultTheme="system"
						disableTransitionOnChange
						enableSystem
						storageKey="stormej.theme"
					>
						<a className="skip" href="#main-content">
							skip to content
						</a>
						<RootProvider theme={{ enabled: false }}>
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
					</ThemeProvider>
				</PostHogProvider>
			</body>
		</html>
	);
}
