import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { listPublications } from "@/lib/publication";
import { PublicationsList } from "./publications-list";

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

export default function Publications() {
	const publications = listPublications();

	return (
		<div className="sj-column">
			<PageHead title="publications">{description}</PageHead>
			<PublicationsList publications={publications} />
		</div>
	);
}
