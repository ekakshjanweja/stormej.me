import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import { Chapter } from "@/components/mdx/chapter";
import { Screens } from "@/components/mdx/screens";
import { PostLayout } from "@/components/site/post-layout";
import { Shots } from "@/components/site/shots";
import {
	buildBreadcrumbSchema,
	buildCreativeWorkSchema,
	jsonLd,
} from "@/lib/schema";
import { workSource } from "@/lib/source";
import { tocFrom } from "@/lib/toc";
import type { WorkImageAsset } from "@/lib/types/types";
import {
	getWork,
	listWork,
	shortWorkName,
	type WorkFrontmatter,
	workYears,
} from "@/lib/work";

function formatRange(start: Date, end?: Date | null) {
	const fmt = (d: Date) =>
		d
			.toLocaleString("default", { month: "short", year: "numeric" })
			.toLowerCase();
	return `${fmt(start)} to ${end ? fmt(end) : "present"}`;
}

/** one key per screenshot, whether it ships as one file or a light/dark pair */
function assetPath(asset: WorkImageAsset) {
	return typeof asset === "string" ? asset : asset.light;
}

interface PageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	return workSource.generateParams().map(({ slug }) => ({
		slug: slug?.[0] ?? "",
	}));
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const { slug } = await params;
	const page = getWork(slug);
	if (!page) {
		notFound();
	}
	const fm = page.data as WorkFrontmatter;

	const canonical = `/work/${slug}`;
	const ogImage = `/og/work/${slug}`;

	return {
		alternates: { canonical },
		description: fm.description,
		openGraph: {
			description: fm.description,
			images: [{ alt: fm.title, height: 630, url: ogImage, width: 1200 }],
			title: fm.title,
			type: "article",
			url: canonical,
		},
		title: fm.title,
		twitter: {
			description: fm.description,
			images: [ogImage],
			title: fm.title,
		},
	};
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;
	const page = getWork(slug);
	if (!page) {
		notFound();
	}

	const fm = page.data as WorkFrontmatter;
	const startDate = new Date(fm.startDate);
	const endDate = fm.endDate ? new Date(fm.endDate) : undefined;
	const MDX = page.data.body;
	const name = shortWorkName(fm.title);

	const chapters = fm.chapters ?? [];
	const chapterIndexById = new Map<string, number>();
	for (const [i, c] of chapters.entries()) {
		chapterIndexById.set(c.id, i);
	}

	const ChapterWithIndex = (props: {
		id: string;
		label: string;
		title: string;
		pullQuote?: string;
		children: React.ReactNode;
	}) => {
		const idx = chapterIndexById.get(props.id) ?? 0;
		const nav = chapters[idx];
		return (
			<Chapter
				{...props}
				index={idx}
				landscape={nav?.landscape}
				media={nav?.media}
			/>
		);
	};

	// screens already beside a chapter don't repeat in the closing set
	const shownInChapters = new Set(
		chapters.flatMap((c) => c.media ?? []).map((asset) => assetPath(asset))
	);
	const ScreensWithTitle = (props: React.ComponentProps<typeof Screens>) => (
		<Screens
			{...props}
			images={props.images?.filter(
				(asset) => !shownInChapters.has(assetPath(asset))
			)}
			title={props.title ?? name}
		/>
	);

	const components = getMDXComponents({
		Chapter: ChapterWithIndex,
		Screens: ScreensWithTitle,
	});

	/* the case study's chapters are its contents; a plain page lists its
	   own headings */
	const toc =
		chapters.length > 0
			? chapters.map((chapter, position) => ({
					id: chapter.id,
					label: `${String(position + 1).padStart(2, "0")} ${chapter.label}`,
				}))
			: tocFrom(page.data.toc);

	const links = [
		fm.website ? { href: fm.website, label: "website" } : null,
		fm.appStore ? { href: fm.appStore, label: "app store" } : null,
		fm.playStore ? { href: fm.playStore, label: "play store" } : null,
	].filter((link) => link !== null);

	const all = listWork();
	const index = all.findIndex((item) => item.slug === slug);
	const next = all[index + 1];
	const end = [
		next
			? {
					href: next.url,
					kicker: `before this, ${workYears(next.startDate, next.endDate)}`,
					title: shortWorkName(next.title),
				}
			: null,
		{ href: "/work", kicker: "every role", title: "back to work" },
	].filter((item) => item !== null);

	// without chapters, the job's own screens close the page
	const images = chapters.length === 0 ? (fm.images ?? []) : [];

	const schemas = [
		buildCreativeWorkSchema({
			about: fm.tech,
			description: fm.description,
			endDate,
			external: [fm.appStore, fm.playStore].filter((s): s is string =>
				Boolean(s)
			),
			kind: "work",
			slug,
			startDate,
			title: fm.title,
			website: fm.website,
		}),
		buildBreadcrumbSchema([
			{ name: "home", url: "/" },
			{ name: "work", url: "/work" },
			{ name: fm.title, url: `/work/${slug}` },
		]),
	];

	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd(); next has no other way to emit structured data
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="work" slug={slug} title={fm.title} />
			<PostLayout
				area="work"
				areaHref="/work"
				areaLabel="work"
				end={end}
				facts={[
					{ label: "role", value: fm.role },
					{ label: "when", value: formatRange(startDate, endDate) },
					fm.tech.length > 0
						? {
								label: "stack",
								value: (
									<span className="tags">
										{fm.tech.map((tech) => (
											<span className="tag" key={tech}>
												{tech}
											</span>
										))}
									</span>
								),
							}
						: null,
					links.length > 0
						? {
								label: "links",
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
				].filter((fact) => fact !== null)}
				lede={fm.challenge ?? fm.overview ?? fm.description}
				meta={[fm.subtitle ?? null].filter(Boolean)}
				title={name}
				titleIsName
				toc={toc}
			>
				<MDX components={components} />
				{images.length > 0 ? <Shots images={images} label={name} /> : null}
			</PostLayout>
		</>
	);
}
