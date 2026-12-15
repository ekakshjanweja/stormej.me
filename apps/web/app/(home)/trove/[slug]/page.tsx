import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import { type PostFact, PostLayout } from "@/components/site/post-layout";
import { AgentSetup } from "@/components/trove/agent-setup";
import {
	buildBreadcrumbSchema,
	buildCreativeWorkSchema,
	jsonLd,
} from "@/lib/schema";
import { troveSource } from "@/lib/source";
import { tocFrom } from "@/lib/toc";
import { listTrove } from "@/lib/trove";
import { isTroveSlugEnabled } from "@/lib/trove-config";

interface PageProps {
	params: Promise<{ slug: string }>;
}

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

export async function generateStaticParams() {
	return troveSource
		.generateParams()
		.map(({ slug }) => ({ slug: slug?.[0] ?? "" }))
		.filter(({ slug }) => isTroveSlugEnabled(slug));
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const { slug } = await params;
	const page = troveSource.getPage([slug]);
	if (!(page && isTroveSlugEnabled(slug))) {
		notFound();
	}

	const { title, description } = page.data as TroveData;

	const canonical = `/trove/${slug}`;
	const ogImage = `/og/trove/${slug}`;

	return {
		alternates: { canonical },
		description,
		openGraph: {
			description,
			images: [{ alt: title, height: 630, url: ogImage, width: 1200 }],
			title,
			type: "article",
			url: canonical,
		},
		title,
		twitter: {
			description,
			images: [ogImage],
			title,
		},
	};
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;
	const page = troveSource.getPage([slug]);
	if (!(page && isTroveSlugEnabled(slug))) {
		notFound();
	}

	const MDX = page.data.body;
	const data = page.data as TroveData;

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

	const pieces = listTrove();
	const index = pieces.findIndex((piece) => piece.slug === slug);
	const next = index >= 0 ? pieces[(index + 1) % pieces.length] : undefined;
	const end = [
		next && next.slug !== slug
			? { href: next.url, kicker: "next piece", title: next.title }
			: null,
		{ href: "/trove", kicker: "every piece", title: "back to the trove" },
	].filter((item) => item !== null);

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
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd(); next has no other way to emit structured data
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="trove" slug={slug} title={data.title} />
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
				toc={tocFrom(page.data.toc)}
			>
				<MDX
					components={getMDXComponents({
						a: createRelativeLink(troveSource, page),
					})}
				/>
			</PostLayout>
		</>
	);
}
