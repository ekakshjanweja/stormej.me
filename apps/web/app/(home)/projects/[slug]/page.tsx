import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import { Plate, PlateImage } from "@/components/site/plate";
import { type PostFact, PostLayout } from "@/components/site/post-layout";
import { Shots } from "@/components/site/shots";
import { YouTubeVideo } from "@/components/video-component";
import { VideoPlayer } from "@/components/video-player";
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
import { projectsSource } from "@/lib/source";
import { tocFrom } from "@/lib/toc";

interface PageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	return projectsSource.generateParams().map(({ slug }) => ({
		slug: slug?.[0] ?? "",
	}));
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const { slug } = await params;
	const page = getProject(slug);
	if (!page) {
		notFound();
	}
	const fm = page.data as ProjectFrontmatter;

	const description = fm.description ?? fm.subtitle;
	const canonical = `/projects/${slug}`;
	const ogImage = `/og/projects/${slug}`;

	return {
		alternates: { canonical },
		description,
		openGraph: {
			description,
			images: [{ alt: fm.title, height: 630, url: ogImage, width: 1200 }],
			title: fm.title,
			type: "article",
			url: canonical,
		},
		title: fm.title,
		twitter: {
			description,
			images: [ogImage],
			title: fm.title,
		},
	};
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

/** the next shown project, round the list, and the way back */
function projectEnd(slug: string) {
	const shown = listProjects().filter(
		(project) => !(project.hidden || project.archived)
	);
	const index = shown.findIndex((project) => project.slug === slug);
	const next = index >= 0 ? shown[(index + 1) % shown.length] : undefined;
	return [
		next && next.slug !== slug
			? {
					href: next.url,
					kicker: `next project, ${[next.kind, next.year].filter(Boolean).join(", ")}`,
					title: next.title,
				}
			: null,
		{ href: "/projects", kicker: "every project", title: "back to projects" },
	].filter((item) => item !== null);
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;
	const page = getProject(slug);
	if (!page) {
		notFound();
	}

	const fm = page.data as ProjectFrontmatter;
	const MDX = page.data.body;
	// a few projects are frontmatter only: no story, just screens
	const hasBody = page.data.structuredData.contents.length > 0;
	const images = (fm.images ?? []).map((image) =>
		image.startsWith("/") ? image : `/${image}`
	);
	const showGallery = !fm.inlineGallery && images.length > 0;
	const demo = projectDemo(fm);
	const facts = projectFacts(fm);
	const end = projectEnd(slug);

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
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd(); next has no other way to emit structured data
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="project" slug={slug} title={fm.title} />
			<PostLayout
				area="projects"
				areaHref="/projects"
				areaLabel="projects"
				end={end}
				facts={facts}
				head={demo}
				lede={fm.description ?? fm.subtitle}
				meta={[
					[fm.kind, fm.year].filter(Boolean).join(", ") || null,
					fm.status ?? null,
				].filter(Boolean)}
				notes={fm.highlights}
				notesTitle="in short"
				title={fm.title}
				titleIsName
				toc={hasBody ? tocFrom(page.data.toc) : []}
			>
				{hasBody ? <MDX components={getMDXComponents()} /> : null}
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
			</PostLayout>
		</>
	);
}

const YOUTUBE_URL =
	/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

function extractYouTubeVideoId(url: string): string {
	const match = url.match(YOUTUBE_URL);
	return match ? match[1] : "dQw4w9WgXcQ";
}
