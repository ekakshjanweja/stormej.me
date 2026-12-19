import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import type { ReactNode } from "react";
import { NotFoundPage } from "@/components/site/not-found-page";
import { SiteChrome } from "@/components/site/site-chrome";
import { SITE_URL } from "@/lib/head";
import { PostHogProvider } from "@/lib/providers/posthog-provider";
import { ThemeProvider } from "@/lib/providers/theme-provider";
import { buildWebSiteSchema, jsonLd, SITE_TAGLINE } from "@/lib/schema";
import { colorsCss, DEFAULT_COLORS, sameColors } from "@/lib/site-colors";
import { getSiteColors } from "@/lib/site-colors.server";
import { TINT_GATE } from "@/lib/tint";
import siteCss from "@/styles/site.css?url";

/* marks the page as scripted before the first paint, so the marker strokes
   that draw on as each area arrives start undrawn only when a script will
   draw them */
const JS_GATE = `document.documentElement.classList.add("js")`;

const KEYWORDS = [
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
].join(", ");

const loadColorsCss = createServerFn({ method: "GET" }).handler(async () => {
	const colors = await getSiteColors();
	return sameColors(colors, DEFAULT_COLORS) ? "" : colorsCss(colors);
});

export const Route = createRootRoute({
	component: RootComponent,
	head: () => ({
		links: [{ href: "/favicon.ico", rel: "icon" }],
		meta: [
			{ charSet: "utf-8" },
			{ content: "width=device-width, initial-scale=1", name: "viewport" },
			{ title: "ekaksh janweja - mobile engineer" },
			{ content: SITE_TAGLINE, name: "description" },
			{ content: "stormej.me", name: "application-name" },
			{ content: "ekaksh janweja", name: "author" },
			{ content: KEYWORDS, name: "keywords" },
			{ content: "technology", name: "category" },
			{
				content:
					"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
				name: "robots",
			},
			{ content: "ekaksh janweja", property: "og:title" },
			{ content: SITE_TAGLINE, property: "og:description" },
			{ content: "ekaksh janweja", property: "og:site_name" },
			{ content: "en_us", property: "og:locale" },
			{ content: "website", property: "og:type" },
			{ content: SITE_URL, property: "og:url" },
			{ content: `${SITE_URL}/og/home.png`, property: "og:image" },
			{ content: "1200", property: "og:image:width" },
			{ content: "630", property: "og:image:height" },
			{
				content: `ekaksh janweja, ${SITE_TAGLINE}`,
				property: "og:image:alt",
			},
			{ content: "summary_large_image", name: "twitter:card" },
			{ content: "@ekaksh_janweja", name: "twitter:creator" },
			{ content: "ekaksh janweja", name: "twitter:title" },
			{ content: SITE_TAGLINE, name: "twitter:description" },
			{ content: `${SITE_URL}/og/home.png`, name: "twitter:image" },
		],
	}),
	loader: async () => ({ colorsCss: await loadColorsCss() }),
	notFoundComponent: RootNotFound,
	shellComponent: RootDocument,
	staleTime: Number.POSITIVE_INFINITY,
});

/* an address that matches no route puts on the classic frame itself */
function RootNotFound() {
	return (
		<>
			{/* biome-ignore lint/suspicious/noUnknownAttribute: react 19 hoists a stylesheet with a precedence into <head> */}
			<link href={siteCss} precedence="default" rel="stylesheet" />
			<title>not found - ekaksh janweja</title>
			<meta content="noindex, nofollow" name="robots" />
			<SiteChrome>
				<NotFoundPage />
			</SiteChrome>
		</>
	);
}

function RootComponent() {
	const { colorsCss: published } = Route.useLoaderData();
	return (
		<>
			<style
				// biome-ignore lint/security/noDangerouslySetInnerHtml: generated from validated #rrggbb colours only (lib/site-colors.ts)
				dangerouslySetInnerHTML={{ __html: published }}
				id="site-colors"
			/>
			<Outlet />
		</>
	);
}

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
				{/* the browser chrome reads a literal: these are --paper in each
				    theme. here rather than in head(), which keeps one tag per name */}
				<meta
					content="#f8f5f0" // check-design-ignore: --paper, light
					media="(prefers-color-scheme: light)"
					name="theme-color"
				/>
				<meta
					content="#000000" // check-design-ignore: --paper, dark
					media="(prefers-color-scheme: dark)"
					name="theme-color"
				/>
			</head>
			<body suppressHydrationWarning>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed one-line gate, no user input
					dangerouslySetInnerHTML={{ __html: JS_GATE }}
				/>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed one-line gate: the saved tint, before the first paint
					dangerouslySetInnerHTML={{ __html: TINT_GATE }}
				/>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd()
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
						{children}
					</ThemeProvider>
				</PostHogProvider>
				<Scripts />
			</body>
		</html>
	);
}
