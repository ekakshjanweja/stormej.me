import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { Empty } from "@/components/site/empty";
import { Paper } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { trackPublicationsListViewed } from "@/lib/analytics";
import { pageHead } from "@/lib/head";
import { listPublications, withHuggingFaceDownloads } from "@/lib/publication";

const description = "papers, preprints, and research write-ups";

const loadPublications = createServerFn({ method: "GET" }).handler(
	async () => await withHuggingFaceDownloads(listPublications())
);

/** reports that the publications list was opened */
function PublicationsViewed() {
	useEffect(() => {
		trackPublicationsListViewed();
	}, []);
	return null;
}

function Publications() {
	const papers = Route.useLoaderData();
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

export const Route = createFileRoute("/_site/publications/")({
	component: Publications,
	head: () =>
		pageHead({
			description,
			path: "/publications",
			title: "publications",
		}),
	loader: () => loadPublications(),
});
