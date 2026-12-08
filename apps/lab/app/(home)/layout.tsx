import { SiteFooter, SiteHeader } from "@stormej/design/chrome";
import { SITE_BRAND, SITE_NAV, THEME_GATE } from "@stormej/design/nav";
import type { Metadata, Viewport } from "next";
import { DesktopOnly } from "@/components/desktop-only";
import { ModeToggle } from "@/components/mode-toggle";
import { fontVariables } from "@/lib/fonts";
import { LINKS, PERSON, SITE } from "@/lib/profile";
import "@stormej/design/tokens.css";
import "@stormej/design/base.css";
import "./home.css";

export const metadata: Metadata = {
	description:
		"experiments in how ekaksh janweja's portfolio could feel. none of them are the site yet.",
	robots: { follow: false, index: false },
	title: "ekaksh janweja · lab",
};

export const viewport: Viewport = {
	themeColor: [
		{ color: "#f1f3ee", media: "(prefers-color-scheme: light)" }, // check-design-ignore: the theme-color meta can't read css variables; matches --color-paper
		{ color: "#0d100c", media: "(prefers-color-scheme: dark)" }, // check-design-ignore: the theme-color meta can't read css variables; matches --color-paper
	],
};

/* the lab sits under stormej.me/experiments; the nav's pages are the main
   site's */
const onSite = (href: string) => `${SITE}${href === "/" ? "" : href}`;

export default function HomeLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html className={fontVariables} lang="en" suppressHydrationWarning>
			<head>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed inline gate from packages/design/nav.ts that has to run before paint
					dangerouslySetInnerHTML={{ __html: THEME_GATE }}
				/>
			</head>
			<body>
				<SiteHeader
					actions={<ModeToggle />}
					brand={SITE_BRAND}
					items={SITE_NAV}
					resolve={onSite}
				/>
				{/* every experiment it lists is desktop only, so the index is too */}
				<DesktopOnly>{children}</DesktopOnly>
				<SiteFooter
					brand={SITE_BRAND}
					end={
						<ul className="sj-slashes">
							<li>
								<a
									href={LINKS.instagram}
									rel="noopener noreferrer"
									target="_blank"
								>
									@stormej.studio
									<span className="sj-sr">
										{" "}
										on instagram (opens in a new tab)
									</span>
								</a>
							</li>
						</ul>
					}
					middle={
						<ul className="sj-slashes">
							<li>{PERSON.location}</li>
							<li>lab</li>
						</ul>
					}
					resolve={onSite}
				/>
			</body>
		</html>
	);
}
