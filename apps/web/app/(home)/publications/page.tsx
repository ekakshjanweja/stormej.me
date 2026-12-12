import type { Metadata } from "next";
import { Empty } from "@/components/site/empty";
import { Paper } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { listPublications, withHuggingFaceDownloads } from "@/lib/publication";
import { PublicationsViewed } from "./viewed";

const description = "papers, preprints, and research write-ups";

export const metadata: Metadata = {
	alternates: { canonical: "/publications" },
	description,
	openGraph: {
		description,
		title: "publications | stormej",
		type: "website",
		url: "https://www.stormej.me/publications",
	},
	title: "publications",
	twitter: {
		description,
		title: "publications | stormej",
	},
};

export default async function Publications() {
	const papers = await withHuggingFaceDownloads(listPublications());
	return (
		<>
			<PublicationsViewed />
			<PageHead
				area="publication"
				label="publication"
				lede={`${description}.`}
				note={papers.length === 1 ? "1 paper" : `${papers.length} papers`}
				title="research, written up"
			/>
			<PageSection area="publication">
				{papers.length === 0 ? (
					<Empty area="publication" line="no papers listed yet." />
				) : (
					<div className="papers">
						{papers.map((paper) => (
							<Paper headingLevel={2} key={paper.slug} paper={paper} />
						))}
					</div>
				)}
			</PageSection>
		</>
	);
}
