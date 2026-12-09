import type { WorkImageAsset } from "@/lib/types/types";
import { listProjects } from "./projects";
import { listWork, shortWorkName, workYears } from "./work";

/* the work wall: ekaksh's real screens and clips, grouped by the entry they
   belong to. which media to show is an editorial pick, so it is written
   here once, with a short caption saying what each screen shows; names,
   kinds, years and lines come from the content files. aspects are the
   files' own width / height. a wideOnly tile drops out on phones, where an
   entry shows two portrait screens side by side or one landscape one */

export type WallTile =
	| {
			alt: string;
			aspect: number;
			caption: string;
			/** light lines on black: set as ink on paper in the light theme */
			drawing?: true;
			kind: "image";
			wideOnly?: true;
			src: WorkImageAsset;
	  }
	| {
			alt: string;
			aspect: number;
			caption: string;
			kind: "video";
			wideOnly?: true;
			poster: string;
			src: string;
	  }
	| {
			alt: string;
			aspect: number;
			caption: string;
			id: "lumen-remote";
			kind: "live";
			wideOnly?: true;
	  };

export interface WallEntry {
	area: "work" | "projects";
	desc: string;
	href: string;
	kind: string;
	name: string;
	slug: string;
	tiles: WallTile[];
	when: string;
}

interface WallPick {
	area: WallEntry["area"];
	slug: string;
	tiles: WallTile[];
}

const PHONE = 1170 / 2532;
const LUMEN_SHOT = 585 / 1266;
const WIDE = 1280 / 720;
const BURROW_SHOT = 1280 / 860;

/* rows of the wall, in reading order; entries in one row share its height */
const ROWS: WallPick[][] = [
	[
		{
			area: "projects",
			slug: "lumen",
			tiles: [
				{
					alt: "lumen's white mode: a warm light dimmed and cooled with one slider",
					aspect: 540 / 960,
					caption: "white mode",
					kind: "video",
					poster: "/videos/lumen/preview-poster.jpg",
					src: "/videos/lumen/preview.mp4",
				},
				{
					alt: "lumen's colour screen: a colour wheel and a brightness pill",
					aspect: LUMEN_SHOT,
					caption: "colour wheel",
					kind: "image",
					src: "/images/lumen/color.webp",
					wideOnly: true,
				},
				{
					alt: "lumen's effects screen: ambient and emergency presets",
					aspect: LUMEN_SHOT,
					caption: "effects",
					kind: "image",
					src: "/images/lumen/effects.webp",
					wideOnly: true,
				},
				{
					alt: "a working copy of lumen's white controls: colour temperature and brightness",
					aspect: 0.62,
					caption: "the remote",
					id: "lumen-remote",
					kind: "live",
				},
			],
		},
	],
	[
		{
			area: "projects",
			slug: "burrow",
			tiles: [
				/* a still, not the preview film: the film is a zoomed pan, so every
				   frame is soft and cuts text at the edge. the film plays on
				   burrow's own page */
				{
					alt: "burrow's cleanup: developer caches it keeps, and 38.78 gb in 543 items previewed with nothing removed",
					aspect: BURROW_SHOT,
					caption: "cleanup",
					kind: "image",
					src: "/images/burrow/cleanup.webp",
				},
				{
					alt: "burrow's overview: a storage headline with numbered suggestions",
					aspect: BURROW_SHOT,
					caption: "storage overview",
					kind: "image",
					src: "/images/burrow/overview.webp",
					wideOnly: true,
				},
			],
		},
	],
	[
		{
			area: "projects",
			slug: "aarthiqai",
			tiles: [
				{
					alt: "aarthiq: need a home loan? just ask. a four-minute call, from the landing page to a loan report",
					aspect: WIDE,
					caption: "the call, landing to report",
					kind: "video",
					poster: "/videos/aarthiq/preview-poster.jpg",
					src: "/videos/aarthiq/preview.mp4",
				},
			],
		},
		{
			area: "projects",
			slug: "turi",
			tiles: [
				{
					alt: "turi's agent workflow: input, an intent check, gmail tools, then text and audio streamed back",
					aspect: 1800 / 1888,
					caption: "agent workflow",
					drawing: true,
					kind: "image",
					src: "/images/turi/agent-workflow.webp",
				},
			],
		},
	],
	[
		{
			area: "work",
			slug: "fpv-labs",
			tiles: [
				{
					alt: "stera by fpv labs: collect multimodal data",
					aspect: PHONE,
					caption: "capture home",
					kind: "image",
					src: {
						dark: "/images/fpv-labs/fpv_one_dark.webp",
						light: "/images/fpv-labs/fpv_one.webp",
					},
				},
				{
					alt: "stera's library: nothing in queue, and every uploaded session with its length",
					aspect: PHONE,
					caption: "upload library",
					kind: "image",
					src: {
						dark: "/images/fpv-labs/fpv_five_dark.webp",
						light: "/images/fpv-labs/fpv_five.webp",
					},
				},
			],
		},
		{
			area: "work",
			slug: "digital-domi",
			tiles: [
				{
					alt: "digital domi's inbox: scanned mail with an open mail action",
					aspect: PHONE,
					caption: "inbox",
					kind: "image",
					src: {
						dark: "/images/domi/domi_two_dark.webp",
						light: "/images/domi/domi_two.webp",
					},
				},
				{
					alt: "digital domi's dashboard: mailers, scan mail and balance",
					aspect: PHONE,
					caption: "dashboard",
					kind: "image",
					src: {
						dark: "/images/domi/domi_three_dark.webp",
						light: "/images/domi/domi_three.webp",
					},
				},
			],
		},
	],
];

type Projects = Map<string, ReturnType<typeof listProjects>[number]>;
type Work = Map<string, ReturnType<typeof listWork>[number]>;

/** one pick with its text filled in from content; none when its page is gone */
function entryFor(pick: WallPick, projects: Projects, work: Work): WallEntry[] {
	if (pick.area === "projects") {
		const project = projects.get(pick.slug);
		if (!project) {
			return [];
		}
		return [
			{
				area: "projects",
				desc: project.subtitle ?? project.description ?? "",
				href: project.url,
				kind: project.kind ?? "project",
				name: project.title,
				slug: pick.slug,
				tiles: pick.tiles,
				when: project.year ? String(project.year) : "",
			},
		];
	}
	const item = work.get(pick.slug);
	if (!item) {
		return [];
	}
	return [
		{
			area: "work",
			desc: item.subtitle ?? item.description ?? "",
			href: item.url,
			kind: item.role,
			name: shortWorkName(item.title),
			slug: pick.slug,
			tiles: pick.tiles,
			when: workYears(item.startDate, item.endDate),
		},
	];
}

/** every row of the wall with its entries' text filled in from content.
    an entry whose page is gone (unpublished, renamed) drops out; `only`
    keeps one area's entries */
export function listWall(only?: WallEntry["area"]): WallEntry[][] {
	const projects: Projects = new Map(listProjects().map((p) => [p.slug, p]));
	const work: Work = new Map(listWork().map((w) => [w.slug, w]));
	return ROWS.map((row) =>
		row
			.filter((pick) => !only || pick.area === only)
			.flatMap((pick) => entryFor(pick, projects, work))
	).filter((row) => row.length > 0);
}
