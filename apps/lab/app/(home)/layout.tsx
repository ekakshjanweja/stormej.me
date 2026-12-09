import type { Metadata, Viewport } from "next";
import { DesktopOnly } from "@/components/desktop-only";
import { LabChrome } from "@/components/lab-chrome";
import { fontVariables } from "@/lib/fonts";
import { DARK_GATE } from "@/lib/theme";
import "@stormej/design/tokens.css";
import "@stormej/design/site.css";
import "./home.css";

export const metadata: Metadata = {
	description:
		"experiments in how ekaksh janweja's portfolio could feel. none of them are the site yet.",
	robots: { follow: false, index: false },
	title: "ekaksh janweja · lab",
};

export const viewport: Viewport = {
	themeColor: [
		{ color: "#f8f5f0", media: "(prefers-color-scheme: light)" }, // check-design-ignore: --paper, light
		{ color: "#120e0b", media: "(prefers-color-scheme: dark)" }, // check-design-ignore: --paper, dark
	],
};

export default function HomeLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html className={fontVariables} lang="en" suppressHydrationWarning>
			<head>
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed, inline gate that has to run before paint
					dangerouslySetInnerHTML={{ __html: DARK_GATE }}
				/>
			</head>
			<body>
				<LabChrome>
					{/* every experiment it lists is desktop only, so the index is too */}
					<DesktopOnly>{children}</DesktopOnly>
				</LabChrome>
			</body>
		</html>
	);
}
