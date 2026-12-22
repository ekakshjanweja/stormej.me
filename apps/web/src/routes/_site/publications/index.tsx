import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { Empty } from "@/components/site/empty";
import { Link } from "@/components/site/link";
import { Odometer } from "@/components/site/odometer";
import { trackPublicationsListViewed } from "@/lib/analytics";
import { pageHead } from "@/lib/head";
import { formatDownloadsCompact } from "@/lib/huggingface";
import {
	listPublications,
	type PublicationListItem,
	withHuggingFaceDownloads,
} from "@/lib/publication";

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

/** a paper as a poster: its live download count as large as the page lets
    it be, then what it is, who wrote it and where to read it, side by side.
    with no count to show, its title takes the large place */
function PaperPoster({ paper }: { paper: PublicationListItem }) {
	const page = `/publications/${paper.slug}`;
	const title = (
		<h2 className={paper.downloads === undefined ? "poster-lead" : "pub-title"}>
			<Link href={page}>{paper.title}</Link>
		</h2>
	);
	const facts = [
		{ label: "where", value: paper.venue?.toLowerCase() },
		{ label: "when", value: paper.formattedDate.toLowerCase() },
		{ label: "arxiv", value: paper.arxivId },
	].filter((fact) => fact.value);
	return (
		<article className="poster">
			{paper.downloads === undefined ? (
				title
			) : (
				<p className="poster-figure">
					<b className="numeral-n">
						<Odometer value={formatDownloadsCompact(paper.downloads)} />
					</b>
					<span className="numeral-cap">
						dataset downloads, live from hugging face
					</span>
				</p>
			)}
			<div className="poster-text">
				{paper.downloads === undefined ? null : title}
				<div>
					<p className="poster-line">{paper.description}</p>
					<p className="pub-by">{paper.authors.join(", ").toLowerCase()}</p>
				</div>
				<div>
					<dl className="post-facts">
						{facts.map((fact) => (
							<div key={fact.label}>
								<dt>{fact.label}</dt>
								<dd>{fact.value}</dd>
							</div>
						))}
					</dl>
					<p className="pub-links">
						<a
							className="ln"
							href={paper.paperUrl}
							rel="noopener noreferrer"
							target="_blank"
						>
							read on arxiv
						</a>
						{paper.huggingfaceUrl ? (
							<a
								className="ln"
								href={paper.huggingfaceUrl}
								rel="noopener noreferrer"
								target="_blank"
							>
								{paper.huggingface?.[0]?.label ?? "the"} dataset
							</a>
						) : null}
						<Link className="ln" href={page}>
							the paper, in short
						</Link>
					</p>
				</div>
			</div>
		</article>
	);
}

function Publications() {
	const papers = Route.useLoaderData();
	return (
		<div className="wrap posters a-publication">
			<PublicationsViewed />
			<header className="posters-head">
				<div className="home-tag draw">
					<span className="mark">publication</span>
					<p className="note">
						{papers.length === 1 ? "1 paper" : `${papers.length} papers`}
					</p>
				</div>
				<h1 className="front-title">research, written up</h1>
				<p className="front-lede">{description}.</p>
			</header>
			{papers.length === 0 ? (
				<Empty area="publication" line="no papers listed yet." />
			) : (
				papers.map((paper) => <PaperPoster key={paper.slug} paper={paper} />)
			)}
		</div>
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
