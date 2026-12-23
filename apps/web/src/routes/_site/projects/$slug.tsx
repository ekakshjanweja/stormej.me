import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import browserCollections from "collections/browser";
import type { ComponentProps, ComponentType } from "react";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { CaseLayout } from "@/components/case-study/case-layout";
import { Figure } from "@/components/case-study/chapter-figure";
import { CloseUps } from "@/components/case-study/close-up";
import { Spread } from "@/components/case-study/spread";
import { getMDXComponents } from "@/components/mdx";
import { Plate, PlateImage } from "@/components/site/plate";
import type { PostEnd, PostFact } from "@/components/site/post-layout";
import { Shots } from "@/components/site/shots";
import { YouTubeVideo } from "@/components/video-component";
import { VideoPlayer } from "@/components/video-player";
import { closeUpsFor } from "@/lib/close-ups";
import { plainFrontmatter } from "@/lib/frontmatter";
import { pageHead } from "@/lib/head";
import {
	getProject,
	listProjects,
	type ProjectFrontmatter,
} from "@/lib/projects";
import {
	buildBreadcrumbSchema,
	buildCreativeWorkSchema,
	jsonLd,
} from "@/lib/schema";
import { tocFrom } from "@/lib/toc";

interface ProjectPage {
	end: PostEnd[];
	fm: ProjectFrontmatter;
	path: string;
	slug: string;
}

const VIDEO_FILE = /\.(mp4|webm|mov)$/i;

/** the demo: our own player for a self-hosted film, else the youtube embed,
    else the cover still in the film's frame (16:9), so a film added to the
    content file later takes the same place without the page moving */
function projectDemo(fm: ProjectFrontmatter): React.ReactNode {
	const portrait = fm.videoOrientation === "portrait";
	if (fm.video) {
		return (
			<div className={portrait ? "post-film post-film-portrait" : "post-film"}>
				<VideoPlayer
					portrait={portrait}
					poster={fm.videoPoster}
					silent={fm.videoSilent}
					src={fm.video}
					title={fm.title}
				/>
			</div>
		);
	}
	if (fm.youtube) {
		return (
			<div className="plate">
				<YouTubeVideo
					title={fm.title}
					videoId={extractYouTubeVideoId(fm.youtube)}
				/>
			</div>
		);
	}
	if (fm.cover && !VIDEO_FILE.test(fm.cover)) {
		const src = fm.cover.startsWith("/") ? fm.cover : `/${fm.cover}`;
		const dark = fm.coverDark?.startsWith("/") ? fm.coverDark : undefined;
		return (
			<div className="post-film">
				<Plate aspect={16 / 9} className="post-still">
					<PlateImage
						alt={`${fm.title}, as it looks`}
						priority
						sizes="(max-width: 900px) 100vw, 60vw"
						src={dark ? { dark, light: src } : src}
					/>
				</Plate>
			</div>
		);
	}
	return null;
}

function projectFacts(fm: ProjectFrontmatter): PostFact[] {
	const links = [
		fm.website ? { href: fm.website, label: "website" } : null,
		fm.github ? { href: fm.github, label: "github" } : null,
		fm.youtube
			? { href: fm.youtube, label: fm.video ? "youtube" : "demo" }
			: null,
	].filter((link) => link !== null);

	return [
		fm.platform ? { label: "platform", value: fm.platform } : null,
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
	].filter((fact) => fact !== null);
}

/** the story's components, with this project's close-ups where it has them */
function componentsFor(slug: string) {
	const closeUps = closeUpsFor(slug);
	const base = getMDXComponents();
	if (!closeUps) {
		return base;
	}
	const Heading = (base.h3 ?? "h3") as ComponentType<ComponentProps<"h3">>;
	return getMDXComponents({
		h3: (props) => {
			const step = closeUps.steps[props.id ?? ""];
			return (
				<>
					{step ? (
						<div className="step-shown">
							{step.figure ? <Figure figure={step.figure} /> : null}
							{step.closeUp ? <CloseUps parts={[step.closeUp]} /> : null}
						</div>
					) : null}
					<Heading {...props} />
				</>
			);
		},
		Spread: (props: ComponentProps<typeof Spread>) => {
			const after = closeUps.after[props.label];
			return (
				<>
					<Spread {...props} closeUps={closeUps.spreads[props.label]} />
					{after ? <CloseUps parts={after} /> : null}
				</>
			);
		},
	});
}

const loadProject = createServerFn({ method: "GET" })
	.validator((slug: string) => slug)
	.handler(({ data: slug }): ProjectPage => {
		const page = getProject(slug);
		if (!page) {
			throw notFound();
		}
		/* the next shown project, round the list, and the way back */
		const shown = listProjects().filter(
			(project) => !(project.hidden || project.archived)
		);
		const index = shown.findIndex((project) => project.slug === slug);
		const next = index >= 0 ? shown[(index + 1) % shown.length] : undefined;
		const end = [
			next && next.slug !== slug
				? {
						href: next.url,
						kicker: `next project, ${[next.kind, next.year].filter(Boolean).join(", ")}`,
						title: next.title,
					}
				: null,
			{ href: "/projects", kicker: "every project", title: "back to projects" },
		].filter((item) => item !== null);
		return {
			end,
			fm: plainFrontmatter<ProjectFrontmatter>(page.data),
			path: page.path,
			slug,
		};
	});

const clientLoader =
	browserCollections.projects.createClientLoader<ProjectPage>({
		component: ({ default: MDX, structuredData, toc }, { end, fm, slug }) => {
			// a few projects are frontmatter only: no story, just screens
			const hasBody = structuredData.contents.length > 0;
			const images = (fm.images ?? []).map((image) =>
				image.startsWith("/") ? image : `/${image}`
			);
			const showGallery = !fm.inlineGallery && images.length > 0;
			return (
				<CaseLayout
					area="projects"
					areaHref="/projects"
					areaLabel="projects"
					end={end}
					facts={projectFacts(fm)}
					lede={fm.description ?? fm.subtitle}
					meta={[
						[fm.kind, fm.year].filter(Boolean).join(", ") || null,
						fm.status ?? null,
					].filter(Boolean)}
					notes={fm.highlights}
					stage={projectDemo(fm)}
					title={fm.title}
					toc={hasBody ? tocFrom(toc) : []}
				>
					{hasBody ? <MDX components={componentsFor(slug)} /> : null}
					{showGallery ? (
						<section className="screens" id="gallery">
							{hasBody ? <h2>screens</h2> : null}
							<Shots
								images={images}
								label={fm.title}
								landscape={fm.imagesOrientation === "landscape"}
							/>
						</section>
					) : null}
				</CaseLayout>
			);
		},
		id: "projects",
	});

export const Route = createFileRoute("/_site/projects/$slug")({
	component: ProjectPageView,
	head: ({ loaderData, params }) =>
		pageHead({
			description: loaderData?.fm.description ?? loaderData?.fm.subtitle,
			image: `/og/projects/${params.slug}.png`,
			path: `/projects/${params.slug}`,
			title: loaderData?.fm.title,
			type: "article",
		}),
	/* typed in full so its data types head() and the page, whatever the key order */
	loader: async ({
		params,
	}: {
		params: { slug: string };
	}): Promise<ProjectPage> => {
		const project = await loadProject({ data: params.slug });
		await clientLoader.preload(project.path);
		return project;
	},
});

function ProjectPageView() {
	const project = Route.useLoaderData();
	const { fm, slug } = project;
	const Body = clientLoader.getComponent(project.path);
	const schemas = [
		buildCreativeWorkSchema({
			about: fm.tech,
			description: fm.description ?? fm.subtitle,
			external: [fm.github, fm.youtube, fm.video].filter((s): s is string =>
				Boolean(s)
			),
			kind: "projects",
			slug,
			title: fm.title,
			website: fm.website,
		}),
		buildBreadcrumbSchema([
			{ name: "home", url: "/" },
			{ name: "projects", url: "/projects" },
			{ name: fm.title, url: `/projects/${slug}` },
		]),
	];
	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd()
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="project" slug={slug} title={fm.title} />
			<Body {...project} />
		</>
	);
}

const YOUTUBE_URL =
	/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

function extractYouTubeVideoId(url: string): string {
	const match = url.match(YOUTUBE_URL);
	return match ? match[1] : "dQw4w9WgXcQ";
}
