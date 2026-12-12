import type { Area } from "@stormej/design/areas";
import { listBlogs } from "./blog";
import { ELSEWHERE } from "./elsewhere";
import { listProjects } from "./projects";
import { listPublications } from "./publication";
import { listTrove } from "./trove";
import { TROVE_ENABLED } from "./trove-config";
import { listVideos } from "./videos";
import { listWork } from "./work";

/** areas with no section on the home page; their line opens their page */
const OFF_HOME: Partial<Record<ContentsLine["area"], string>> = {
	trove: "/trove",
	watch: "/watch",
};

export interface ContentsLine {
	area: Exclude<Area, "pencil">;
	count: number;
	/** its section on the home page, or its own page when the home has none */
	href: string;
	label: string;
	what: string;
}

/** the hero's contents. each count is the length of the list the area's
    own page renders, so the front of the book never disagrees with it */
export function homeContents(): ContentsLine[] {
	const work = listWork();
	const firstYear = Math.min(
		...work.map((item) => item.startDate.getFullYear())
	);
	const publications = listPublications();
	const lines: Omit<ContentsLine, "href">[] = [
		{
			area: "work",
			count: work.length,
			label: "work",
			what: Number.isFinite(firstYear) ? `teams since ${firstYear}` : "teams",
		},
		{
			area: "projects",
			count: listProjects().filter((project) => !project.hidden).length,
			label: "projects",
			what: "things i made",
		},
		{
			area: "blog",
			count: listBlogs().length,
			label: "blog",
			what: "long posts",
		},
		{
			area: "publication",
			count: publications.length,
			label: "publication",
			what: publications.length === 1 ? "arxiv preprint" : "papers",
		},
		...(TROVE_ENABLED
			? [
					{
						area: "trove" as const,
						count: listTrove().length,
						label: "trove",
						what: "flutter pieces",
					},
				]
			: []),
		{
			area: "watch",
			count: listVideos().length,
			label: "watch",
			what: "videos",
		},
		{
			area: "about",
			count: ELSEWHERE.length,
			label: "about",
			what: "and elsewhere",
		},
	];
	return lines.map((line) => ({
		...line,
		href: OFF_HOME[line.area] ?? `#${line.area}`,
	}));
}

/** 4 is "04", like a book's page numbers */
export const padCount = (n: number) => String(n).padStart(2, "0");
