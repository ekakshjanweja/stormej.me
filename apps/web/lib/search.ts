import type { AdvancedIndex } from "fumadocs-core/search/server";
import { listBlogs } from "@/lib/blog";
import {
	askClaude,
	cal,
	email,
	github,
	instagram,
	linkedin,
	mailTo,
	resume,
	xDotCom,
	youtubePlaylist,
} from "@/lib/constants/links";
import { GEAR } from "@/lib/gear";
import { listProjects } from "@/lib/projects";
import { listPublications } from "@/lib/publication";
import {
	projectsSource,
	publicationsSource,
	source,
	troveSource,
	workSource,
} from "@/lib/source";
import { PLAYABLE_REELS, reelCode, reelDate } from "@/lib/strip/profile";
import { listTrove } from "@/lib/trove";
import { TROVE_ENABLED } from "@/lib/trove-config";
import { formatVideoDuration, listVideos, videoHref } from "@/lib/videos";
import { listFilms } from "@/lib/watch";
import { listWork } from "@/lib/work";

/** the group a result is listed under: an area, or the two that aren't */
export type SearchGroup =
	| "work"
	| "projects"
	| "blog"
	| "publication"
	| "trove"
	| "watch"
	| "about"
	| "pages"
	| "elsewhere";

type Content = AdvancedIndex["structuredData"]["contents"][number];

const line = (content: string, heading?: string): Content => ({
	content,
	heading,
});

/** frontmatter that isn't in the body but is worth finding by: the role,
    the stack, the platform */
function metaLines(data: Record<string, unknown>): Content[] {
	const words: string[] = [];
	for (const key of ["subtitle", "role", "kind", "platform", "overview"]) {
		const value = data[key];
		if (typeof value === "string" && value) {
			words.push(value);
		}
	}
	for (const key of ["tech", "highlights"]) {
		const value = data[key];
		if (Array.isArray(value) && value.length > 0) {
			words.push(value.join(", "));
		}
	}
	return words.map((word) => line(word));
}

interface MdxData {
	description?: string;
	structuredData: AdvancedIndex["structuredData"];
	title: string;
}

/** the mdx pages of one collection that its list shows */
function fromPages(
	pages: { data: object; url: string }[],
	visible: string[],
	group: SearchGroup
): AdvancedIndex[] {
	const urls = new Set(visible);
	return pages
		.filter((page) => urls.has(page.url))
		.map(({ data, url }) => {
			const { description, structuredData, title } = data as MdxData;
			return {
				breadcrumbs: [group],
				description,
				id: url,
				structuredData: {
					contents: [
						...metaLines(data as Record<string, unknown>),
						...structuredData.contents,
					],
					headings: structuredData.headings,
				},
				tag: group,
				title,
				url,
			};
		});
}

const urlsOf = (items: { url: string }[]) => items.map((item) => item.url);

/** a page with no mdx behind it: a title, a line, and what's on it */
function entry(
	group: SearchGroup,
	url: string,
	title: string,
	description: string,
	lines: string[] = []
): AdvancedIndex {
	return {
		breadcrumbs: [group],
		description,
		id: url,
		structuredData: { contents: lines.map((text) => line(text)), headings: [] },
		tag: group,
		title,
		url,
	};
}

/** everything on the site, in one index: the mdx with its headings and
    paragraphs, and the pages, films, gear and links that have none.
    hidden and unpublished things stay out, as they do from the lists */
export function searchIndexes(): AdvancedIndex[] {
	const projects = listProjects().filter((project) => !project.hidden);
	const papers = listPublications().map(
		(paper) => `/publications/${paper.slug}`
	);
	return [
		...fromPages(workSource.getPages(), urlsOf(listWork()), "work"),
		...fromPages(projectsSource.getPages(), urlsOf(projects), "projects"),
		...fromPages(source.getPages(), urlsOf(listBlogs()), "blog"),
		...fromPages(publicationsSource.getPages(), papers, "publication"),
		...fromPages(troveSource.getPages(), urlsOf(listTrove()), "trove"),
		...listVideos().map((video) =>
			entry(
				"watch",
				videoHref(video.id),
				video.title,
				`a ${formatVideoDuration(video.durationSeconds)} video on youtube`
			)
		),
		...PLAYABLE_REELS.map((reel) =>
			entry(
				"watch",
				`/watch#reel-${reelCode(reel)}`,
				reel.title,
				`a reel, ${reelDate(reel.date)}`
			)
		),
		...listFilms().map((film) =>
			entry(
				"watch",
				`/watch#film-${film.slug}`,
				`${film.title}, the film`,
				`a ${film.seconds} second film`
			)
		),
		entry("watch", "/watch", "watch", "reels, films and sessions", [
			"youtube playlist",
		]),
		entry(
			"about",
			"/about",
			"about",
			"founding engineer building products from idea to production. right now at bullzeye, on iphone lidar.",
			["ekaksh janweja", "based in new delhi, ist"]
		),
		entry("pages", "/work", "work", "everywhere i've worked"),
		entry("pages", "/projects", "projects", "things i've made on the side"),
		entry("pages", "/blog", "blog", "what i've written"),
		entry("pages", "/publications", "publications", "papers"),
		...(TROVE_ENABLED
			? [entry("pages", "/trove", "trove", "flutter components i use")]
			: []),
		entry(
			"pages",
			"/gear",
			"gear",
			"the hardware i use day to day",
			GEAR.map((item) => `${item.label}: ${item.value}`)
		),
		entry("pages", resume, "resume", "the one-page version, and the pdf", [
			"cv",
		]),
		entry("pages", "/brand", "brand", "the mark, the wordmark and the files"),
		entry("pages", "/privacy", "privacy", "what this site collects"),
		entry("pages", "/terms", "terms", "the terms of the site"),
		entry("elsewhere", mailTo, "email", email, ["contact, write to me"]),
		entry("elsewhere", cal, "book a call", "cal.com", ["meeting, chat"]),
		entry("elsewhere", askClaude, "ask claude about me", "claude.ai"),
		entry("elsewhere", github, "github", "ekakshjanweja", ["code"]),
		entry("elsewhere", xDotCom, "x", "ekaksh_janweja", ["twitter"]),
		entry("elsewhere", linkedin, "linkedin", "ekakshjanweja"),
		entry("elsewhere", instagram, "instagram", "stormej.studio"),
		entry("elsewhere", youtubePlaylist, "youtube", "the playlist"),
	];
}
