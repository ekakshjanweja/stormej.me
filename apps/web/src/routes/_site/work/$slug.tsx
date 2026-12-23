import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import browserCollections from "collections/browser";
import type { ComponentProps, ReactNode } from "react";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { CaseLayout, StageScreens } from "@/components/case-study/case-layout";
import { getMDXComponents } from "@/components/mdx";
import { Chapter } from "@/components/mdx/chapter";
import { HuggingFaceStatsContext } from "@/components/mdx/hugging-face-stat";
import { Screens } from "@/components/mdx/screens";
import type { PostEnd } from "@/components/site/post-layout";
import { Shots } from "@/components/site/shots";
import { plainFrontmatter } from "@/lib/frontmatter";
import { pageHead } from "@/lib/head";
import {
	fetchHuggingFaceStats,
	type HuggingFaceRepoStats,
} from "@/lib/huggingface";
import { huggingFaceRefsIn } from "@/lib/huggingface-refs";
import { rawWork } from "@/lib/raw-content";
import {
	buildBreadcrumbSchema,
	buildCreativeWorkSchema,
	jsonLd,
} from "@/lib/schema";
import { tocFrom } from "@/lib/toc";
import type { WorkImageAsset } from "@/lib/types/types";
import { getWork, listWork, type WorkFrontmatter } from "@/lib/work";
import { chapterFigure } from "@/lib/work-figures";
import { shortWorkName, workYears } from "@/lib/work-format";
import { workScreens } from "@/lib/work-screens";

function formatRange(start: Date, end?: Date | null) {
	const fmt = (d: Date) =>
		d
			.toLocaleString("en-US", {
				month: "short",
				timeZone: "UTC",
				year: "numeric",
			})
			.toLowerCase();
	return `${fmt(start)} to ${end ? fmt(end) : "present"}`;
}

/** one key per screenshot, whether it ships as one file or a light/dark pair */
function assetPath(asset: WorkImageAsset) {
	return typeof asset === "string" ? asset : asset.light;
}

/* the opening mat holds this many of a role's screens */
const STAGE_SCREENS = 3;

interface WorkPage {
	end: PostEnd[];
	fm: WorkFrontmatter;
	huggingFace: Record<string, HuggingFaceRepoStats>;
	path: string;
	slug: string;
}

const loadWork = createServerFn({ method: "GET" })
	.validator((slug: string) => slug)
	.handler(async ({ data: slug }): Promise<WorkPage> => {
		const page = getWork(slug);
		if (!page) {
			throw notFound();
		}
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

		/* live figures the mdx shows (<HuggingFaceStat>), fetched here so
		   they're in the first paint */
		const stats = await fetchHuggingFaceStats(
			huggingFaceRefsIn(rawWork(slug) ?? "")
		);

		return {
			end,
			fm: plainFrontmatter<WorkFrontmatter>(page.data),
			huggingFace: Object.fromEntries(stats.map((repo) => [repo.id, repo])),
			path: page.path,
			slug,
		};
	});

const clientLoader = browserCollections.work.createClientLoader<WorkPage>({
	component: (
		{ default: MDX, toc: headings },
		{ end, fm, huggingFace, slug }
	) => {
		const startDate = new Date(fm.startDate);
		const endDate = fm.endDate ? new Date(fm.endDate) : undefined;
		const name = shortWorkName(fm.title);

		const chapters = fm.chapters ?? [];
		const chapterIndexById = new Map<string, number>();
		for (const [i, c] of chapters.entries()) {
			chapterIndexById.set(c.id, i);
		}

		/* the opening mat: the two screens the role's row shows, then the next
		   of its own. none of them is shown again in a chapter */
		const picked = workScreens(slug).map((screen) => screen.src);
		const isPicked = new Set(picked.map(assetPath));
		const stage = [
			...picked,
			...(fm.images ?? []).filter((asset) => !isPicked.has(assetPath(asset))),
		].slice(0, STAGE_SCREENS);
		const onStage = new Set(stage.map(assetPath));
		const offStage = (asset: WorkImageAsset) => !onStage.has(assetPath(asset));

		const ChapterWithIndex = (props: {
			id: string;
			label: string;
			title: string;
			pullQuote?: string;
			children: ReactNode;
		}) => {
			const idx = chapterIndexById.get(props.id) ?? 0;
			const nav = chapters[idx];
			return (
				<Chapter
					{...props}
					figure={chapterFigure(slug, props.id)}
					index={idx}
					landscape={nav?.landscape}
					media={nav?.media?.filter(offStage)}
				/>
			);
		};

		// screens already beside a chapter don't repeat in the closing set
		const shownInChapters = new Set(
			chapters.flatMap((c) => c.media ?? []).map((asset) => assetPath(asset))
		);
		const ScreensWithTitle = (props: ComponentProps<typeof Screens>) => (
			<Screens
				{...props}
				images={props.images?.filter(
					(asset) => offStage(asset) && !shownInChapters.has(assetPath(asset))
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
				: tocFrom(headings);

		const links = [
			fm.website ? { href: fm.website, label: "website" } : null,
			fm.appStore ? { href: fm.appStore, label: "app store" } : null,
			fm.playStore ? { href: fm.playStore, label: "play store" } : null,
		].filter((link) => link !== null);

		// without chapters, the job's own screens close the page
		const images =
			chapters.length === 0 ? (fm.images ?? []).filter(offStage) : [];

		return (
			<CaseLayout
				area="work"
				areaHref="/work"
				areaLabel="work"
				chapters={chapters.length > 0}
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
				stage={
					stage.length > 0 ? (
						<StageScreens images={stage} label={name} />
					) : undefined
				}
				title={name}
				toc={toc}
			>
				<HuggingFaceStatsContext value={huggingFace}>
					<MDX components={components} />
				</HuggingFaceStatsContext>
				{images.length > 0 ? <Shots images={images} label={name} /> : null}
			</CaseLayout>
		);
	},
	id: "work",
});

export const Route = createFileRoute("/_site/work/$slug")({
	component: WorkPageView,
	head: ({ loaderData, params }) =>
		pageHead({
			description: loaderData?.fm.description,
			image: `/og/work/${params.slug}.png`,
			path: `/work/${params.slug}`,
			title: loaderData?.fm.title,
			type: "article",
		}),
	/* typed in full so its data types head() and the page, whatever the key order */
	loader: async ({
		params,
	}: {
		params: { slug: string };
	}): Promise<WorkPage> => {
		const work = await loadWork({ data: params.slug });
		await clientLoader.preload(work.path);
		return work;
	},
});

function WorkPageView() {
	const work = Route.useLoaderData();
	const { fm, slug } = work;
	const Body = clientLoader.getComponent(work.path);
	const schemas = [
		buildCreativeWorkSchema({
			about: fm.tech,
			description: fm.description,
			endDate: fm.endDate ? new Date(fm.endDate) : undefined,
			external: [fm.appStore, fm.playStore].filter((s): s is string =>
				Boolean(s)
			),
			kind: "work",
			slug,
			startDate: new Date(fm.startDate),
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
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd()
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="work" slug={slug} title={fm.title} />
			<Body {...work} />
		</>
	);
}
