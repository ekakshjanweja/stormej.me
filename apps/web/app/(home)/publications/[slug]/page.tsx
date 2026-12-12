import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import { type PostFact, PostLayout } from "@/components/site/post-layout";
import {
	fetchHuggingFaceStats,
	formatDownloadsCompact,
	type HuggingFaceRepoRef,
} from "@/lib/huggingface";
import { publicationsSource } from "@/lib/source";
import { tocFrom } from "@/lib/toc";

interface PageProps {
	params: Promise<{ slug: string }>;
}

interface PublicationData {
	arxivId?: string;
	arxivUrl?: string;
	authors?: string[];
	date?: string;
	description?: string;
	doi?: string;
	huggingface?: HuggingFaceRepoRef[];
	pdfUrl?: string;
	title: string;
	venue?: string;
}

const resolveArxivUrl = (arxivId?: string, arxivUrl?: string) => {
	if (arxivUrl) {
		return arxivUrl;
	}
	if (arxivId) {
		return `https://arxiv.org/abs/${arxivId}`;
	}
};

export async function generateStaticParams() {
	return publicationsSource.generateParams().map(({ slug }) => ({
		slug: slug?.[0] ?? "",
	}));
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const { slug } = await params;
	const page = publicationsSource.getPage([slug]);
	if (!page) {
		notFound();
	}

	const { title, description, date } = page.data as PublicationData;

	const canonical = `/publications/${slug}`;

	return {
		alternates: { canonical },
		description,
		openGraph: {
			description,
			publishedTime: date,
			title,
			type: "article",
			url: canonical,
		},
		title,
		twitter: {
			description,
			title,
		},
	};
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;
	const page = publicationsSource.getPage([slug]);
	if (!page) {
		notFound();
	}

	const data = page.data as PublicationData;
	const MDX = page.data.body;

	const dateText = data.date
		? new Date(data.date)
				.toLocaleDateString("en-US", {
					day: "numeric",
					month: "long",
					year: "numeric",
				})
				.toLowerCase()
		: null;

	const arxivUrl = resolveArxivUrl(data.arxivId, data.arxivUrl);
	const authors = data.authors ?? [];
	const hfRepos = await fetchHuggingFaceStats(data.huggingface);

	const links = [
		arxivUrl
			? {
					href: arxivUrl,
					label: data.arxivId ? `arxiv:${data.arxivId}` : "arxiv",
				}
			: null,
		data.pdfUrl ? { href: data.pdfUrl, label: "pdf" } : null,
		data.doi ? { href: `https://doi.org/${data.doi}`, label: "doi" } : null,
	].filter((link) => link !== null);

	const facts: PostFact[] = [
		authors.length > 0
			? { label: "authors", value: authors.join(", ").toLowerCase() }
			: null,
		links.length > 0
			? {
					label: "read it",
					value: (
						<span className="fact-links">
							{links.map((link) => (
								<a
									className="ln"
									href={link.href}
									key={link.href}
									rel="noopener noreferrer"
									target="_blank"
								>
									{link.label}
								</a>
							))}
						</span>
					),
				}
			: null,
	].filter((fact) => fact !== null);

	/* the live numbers open the page: each repo's downloads in the serif,
	   or the repo's name alone when hugging face doesn't answer */
	const head =
		hfRepos.length > 0 ? (
			<div className="figures">
				{hfRepos.map((repo) => (
					<p className="numeral" key={repo.url}>
						<b className="numeral-n">
							{repo.downloads === undefined
								? repo.type
								: formatDownloadsCompact(repo.downloads)}
						</b>
						<span className="numeral-cap">
							{repo.downloads === undefined ? "" : "downloads of "}
							<a
								className="ln"
								href={repo.url}
								rel="noopener noreferrer"
								target="_blank"
							>
								{repo.label ?? repo.id}
							</a>{" "}
							on hugging face
						</span>
					</p>
				))}
			</div>
		) : null;

	return (
		<>
			<ContentViewTracker kind="publication" slug={slug} title={data.title} />
			<PostLayout
				area="publication"
				areaHref="/publications"
				areaLabel="publication"
				end={[
					{
						href: "/publications",
						kicker: "every paper",
						title: "back to publications",
					},
				]}
				facts={facts}
				head={head}
				lede={data.description}
				meta={[data.venue?.toLowerCase() ?? null, dateText].filter(Boolean)}
				title={data.title}
				toc={tocFrom(page.data.toc)}
			>
				<MDX
					components={getMDXComponents({
						a: createRelativeLink(publicationsSource, page),
					})}
				/>
			</PostLayout>
		</>
	);
}
