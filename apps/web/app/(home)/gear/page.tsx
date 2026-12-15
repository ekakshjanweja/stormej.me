import type { Metadata } from "next";
import { PageHead, PageSection } from "@/components/site/page-head";
import { GEAR } from "@/lib/gear";

const description = "the hardware i use day-to-day";

export const metadata: Metadata = {
	alternates: { canonical: "/gear" },
	description,
	openGraph: {
		description,
		images: [
			{
				alt: "stormej — gear",
				height: 630,
				url: "/og/gear",
				width: 1200,
			},
		],
		title: "gear | stormej",
		type: "website",
		url: "https://www.stormej.me/gear",
	},
	title: "gear",
	twitter: {
		description,
		images: ["/og/gear"],
		title: "gear | stormej",
	},
};

export default function Gear() {
	return (
		<>
			<PageHead
				area="pencil"
				label="gear"
				lede="the hardware i use day to day."
				note={`${GEAR.length} things on the desk`}
				title="what's on the desk"
			/>
			<PageSection area="pencil">
				<dl className="ledger">
					{GEAR.map(({ label, value }) => (
						<div key={label}>
							<dt>{label}</dt>
							<dd>{value}</dd>
						</div>
					))}
				</dl>
			</PageSection>
		</>
	);
}
