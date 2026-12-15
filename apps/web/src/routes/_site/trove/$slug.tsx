import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import browserCollections from "collections/browser";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import {
	type PostEnd,
	type PostFact,
	PostLayout,
} from "@/components/site/post-layout";
import { AgentSetup } from "@/components/trove/agent-setup";
import { plainFrontmatter } from "@/lib/frontmatter";
import { pageHead } from "@/lib/head";
import {
	buildBreadcrumbSchema,
	buildCreativeWorkSchema,
	jsonLd,
} from "@/lib/schema";
import { troveSource } from "@/lib/source";
import { tocFrom } from "@/lib/toc";
import { listTrove } from "@/lib/trove";
import { isTroveSlugEnabled } from "@/lib/trove-config";

interface TroveData {
	date?: string;
	description?: string;
	github?: string;
	lines?: number;
	sourceFile?: string;
	subtitle?: string;
	tech?: string[];
	title: string;
}

interface TrovePage {
	data: TroveData;
	end: PostEnd[];
	path: string;
	slug: string;
}

const loadPiece = createServerFn({ method: "GET" })
	.validator((slug: string) => slug)
	.handler(({ data: slug }): TrovePage => {
		const page = troveSource.getPage([slug]);
		if (!(page && isTroveSlugEnabled(slug))) {
			throw notFound();
		}
		const pieces = listTrove();
		const index = pieces.findIndex((piece) => piece.slug === slug);
		const next = index >= 0 ? pieces[(index + 1) % pieces.length] : undefined;
		const end = [
			next && next.slug !== slug
				? { href: next.url, kicker: "next piece", title: next.title }
				: null,
			{ href: "/trove", kicker: "every piece", title: "back to the trove" },
		].filter((item) => item !== null);
		return {
			data: plainFrontmatter<TroveData>(page.data),
			end,
			path: page.path,
			slug,
		};
	});

const clientLoader = browserCollections.trove.createClientLoader<TrovePage>({
	component: ({ default: MDX, toc }, { data, end, slug }) => {
		const facts: PostFact[] = [
			data.sourceFile
				? {
						label: "file",
						value: (
							<code className="fact-code">
								{data.sourceFile}
								{data.lines ? ` · ${data.lines} lines` : ""}
							</code>
						),
					}
				: null,
			data.tech && data.tech.length > 0
				? {
						label: "for",
						value: (
							<span className="tags">
								{data.tech.map((tech) => (
									<span className="tag" key={tech}>
										{tech}
									</span>
								))}
							</span>
						),
					}
				: null,
			data.github
				? {
						label: "source",
						value: (
							<a
								className="ln"
								href={data.github}
								rel="noopener noreferrer"
								target="_blank"
							>
								github
							</a>
						),
					}
				: null,
		].filter((fact) => fact !== null);

		return (
			<PostLayout
				area="trove"
				areaHref="/trove"
				areaLabel="trove"
				end={end}
				facts={facts}
				head={<AgentSetup slug={slug} title={data.title} />}
				lede={data.description}
				meta={[data.subtitle ?? null].filter(Boolean)}
				title={data.title}
				toc={tocFrom(toc)}
			>
				<MDX components={getMDXComponents()} />
			</PostLayout>
		);
	},
	id: "trove",
});

export const Route = createFileRoute("/_site/trove/$slug")({
	component: TrovePageView,
	head: ({ loaderData, params }) =>
		pageHead({
			description: loaderData?.data.description,
			image: `/og/trove/${params.slug}.png`,
			path: `/trove/${params.slug}`,
			title: loaderData?.data.title,
			type: "article",
		}),
	/* typed in full so its data types head() and the page, whatever the key order */
	loader: async ({
		params,
	}: {
		params: { slug: string };
	}): Promise<TrovePage> => {
		const piece = await loadPiece({ data: params.slug });
		await clientLoader.preload(piece.path);
		return piece;
	},
});

function TrovePageView() {
	const piece = Route.useLoaderData();
	const { data, slug } = piece;
	const Body = clientLoader.getComponent(piece.path);
	const schemas = [
		buildCreativeWorkSchema({
			about: data.tech,
			description: data.description,
			external: data.github ? [data.github] : undefined,
			kind: "trove",
			slug,
			startDate: data.date,
			title: data.title,
		}),
		buildBreadcrumbSchema([
			{ name: "home", url: "/" },
			{ name: "trove", url: "/trove" },
			{ name: data.title, url: `/trove/${slug}` },
		]),
	];
	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd()
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="trove" slug={slug} title={data.title} />
			<Body {...piece} />
		</>
	);
}
