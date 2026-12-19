import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import browserCollections from "collections/browser";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import { type PostFact, PostLayout } from "@/components/site/post-layout";
import { plainFrontmatter } from "@/lib/frontmatter";
import { pageHead } from "@/lib/head";
import {
	fetchHuggingFaceStats,
	formatDownloadsCompact,
	type HuggingFaceRepoRef,
	type HuggingFaceRepoStats,
} from "@/lib/huggingface";
import { publicationsSource } from "@/lib/source";
import { tocFrom } from "@/lib/toc";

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

interface PublicationPage {
	data: PublicationData;
	hfRepos: HuggingFaceRepoStats[];
	path: string;
	slug: string;
}

const loadPublication = createServerFn({ method: "GET" })
	.validator((slug: string) => slug)
	.handler(async ({ data: slug }): Promise<PublicationPage> => {
		const page = publicationsSource.getPage([slug]);
		if (!page) {
			throw notFound();
		}
		const data = plainFrontmatter<PublicationData>(page.data);
		return {
			data,
			hfRepos: await fetchHuggingFaceStats(data.huggingface),
			path: page.path,
			slug,
		};
	});

const clientLoader =
	browserCollections.publications.createClientLoader<PublicationPage>({
		component: ({ default: MDX, toc }, { data, hfRepos }) => {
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
					toc={tocFrom(toc)}
				>
					<MDX components={getMDXComponents()} />
				</PostLayout>
			);
		},
		id: "publications",
	});

export const Route = createFileRoute("/_site/publications/$slug")({
	component: PublicationPageView,
	head: ({ loaderData, params }) =>
		pageHead({
			description: loaderData?.data.description,
			path: `/publications/${params.slug}`,
			publishedTime: loaderData?.data.date,
			title: loaderData?.data.title,
			type: "article",
		}),
	/* typed in full so its data types head() and the page, whatever the key order */
	loader: async ({
		params,
	}: {
		params: { slug: string };
	}): Promise<PublicationPage> => {
		const publication = await loadPublication({ data: params.slug });
		await clientLoader.preload(publication.path);
		return publication;
	},
});

function PublicationPageView() {
	const publication = Route.useLoaderData();
	const Body = clientLoader.getComponent(publication.path);
	return (
		<>
			<ContentViewTracker
				kind="publication"
				slug={publication.slug}
				title={publication.data.title}
			/>
			<Body {...publication} />
		</>
	);
}
