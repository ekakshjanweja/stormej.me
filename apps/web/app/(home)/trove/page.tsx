import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pieces } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { listTrove } from "@/lib/trove";
import { TROVE_ENABLED } from "@/lib/trove-config";

const description = "flutter stuff i actually use. copy one file, ship.";

export const metadata: Metadata = {
	alternates: { canonical: "/trove" },
	description,
	openGraph: {
		description,
		images: [
			{
				alt: "stormej — trove",
				height: 630,
				url: "/og/trove",
				width: 1200,
			},
		],
		title: "trove | stormej",
		type: "website",
		url: "https://www.stormej.me/trove",
	},
	title: "trove",
	twitter: {
		description,
		images: ["/og/trove"],
		title: "trove | stormej",
	},
};

export default function Trove() {
	if (!TROVE_ENABLED) {
		notFound();
	}
	const items = listTrove();
	return (
		<>
			<PageHead
				area="trove"
				label="trove"
				lede={description}
				note="copy them, no package to install"
				title="flutter pieces, free to take"
			/>
			<PageSection area="trove">
				<Pieces items={items} />
			</PageSection>
		</>
	);
}
