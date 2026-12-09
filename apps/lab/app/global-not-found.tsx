import type { Metadata, Viewport } from "next";
import { LabChrome } from "@/components/lab-chrome";
import { LAB_INDEX, withBase } from "@/lib/base";
import { fontVariables } from "@/lib/fonts";
import { DARK_GATE } from "@/lib/theme";
import "@stormej/design/tokens.css";
import "@stormej/design/site.css";
import "./(home)/home.css";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "not found · lab",
};

export const viewport: Viewport = {
	themeColor: [
		{ color: "#f8f5f0", media: "(prefers-color-scheme: light)" }, // check-design-ignore: --paper, light
		{ color: "#000000", media: "(prefers-color-scheme: dark)" }, // check-design-ignore: --paper, dark
	],
};

export default function GlobalNotFound() {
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
					<div className="wrap cols lab-head lab-lost">
						<div className="lab-head-side">
							<span className="mark a-pencil">404</span>
						</div>
						<div className="lab-head-body">
							<h1 className="lab-title">
								not <span className="lab-swipe">here</span>
							</h1>
							<p className="lede">
								that experiment doesn't exist, or got deleted.{" "}
								<a className="ln" href={withBase(LAB_INDEX)}>
									back to the lab
								</a>
								.
							</p>
						</div>
					</div>
				</LabChrome>
			</body>
		</html>
	);
}
