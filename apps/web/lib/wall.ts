import type { WorkImageAsset } from "@/lib/types/types";
import { listProjects } from "./projects";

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
	  };

export interface WallEntry {
	desc: string;
	href: string;
	kind: string;
	name: string;
	slug: string;
	tiles: WallTile[];
	when: string;
}

interface WallPick {
	slug: string;
	tiles: WallTile[];
}

const WIDE = 1280 / 720;
const BURROW_SHOT = 1280 / 860;
const UMBER_SHOT = 1280 / 840;

/* rows of the wall, in reading order; entries in one row share its height */
const ROWS: WallPick[][] = [
	[
		{
			slug: "umber",
			tiles: [
				{
					alt: "umber's walkthrough: a chat that turns a portfolio reel into a carousel, then drafts, the calendar and design",
					aspect: 960 / 630,
					caption: "walkthrough",
					kind: "video",
					poster: "/videos/umber/preview-poster.jpg",
					src: "/videos/umber/preview.mp4",
				},
				{
					alt: "umber's chat: a carousel drafted in your voice, its hook, five slides and a caption beside the conversation",
					aspect: UMBER_SHOT,
					caption: "chat",
					kind: "image",
					src: {
						dark: "/images/umber/chat-dark.webp",
						light: "/images/umber/chat-light.webp",
					},
					wideOnly: true,
				},
				{
					alt: "umber's calendar: a month of planned, recorded and scheduled posts, with drafts not on the calendar yet",
					aspect: UMBER_SHOT,
					caption: "calendar",
					kind: "image",
					src: {
						dark: "/images/umber/calendar-dark.webp",
						light: "/images/umber/calendar-light.webp",
					},
					wideOnly: true,
				},
			],
		},
	],
	[
		{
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
];

type Projects = Map<string, ReturnType<typeof listProjects>[number]>;

/** one pick with its text filled in from content; none when its page is gone */
function entryFor(pick: WallPick, projects: Projects): WallEntry[] {
	const project = projects.get(pick.slug);
	if (!project) {
		return [];
	}
	return [
		{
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

/** every row of the wall with its entries' text filled in from content. an
    entry whose page is gone (unpublished, renamed) drops out. the wall is
    projects only: things ekaksh made on his own (statement 7). a role's
    screens sit with the role, in the work ledger (WORK_SCREENS) */
export function listWall(): WallEntry[][] {
	const projects: Projects = new Map(listProjects().map((p) => [p.slug, p]));
	return ROWS.map((row) =>
		row.flatMap((pick) => entryFor(pick, projects))
	).filter((row) => row.length > 0);
}

/** a role's app as it looks, shown beside the role in the work ledger */
export interface WorkScreen {
	alt: string;
	caption: string;
	src: WorkImageAsset;
}

const WORK_SCREENS: Record<string, WorkScreen[]> = {
	"digital-domi": [
		{
			alt: "digital domi's inbox: scanned mail with an open mail action",
			caption: "inbox",
			src: {
				dark: "/images/domi/domi_two_dark.webp",
				light: "/images/domi/domi_two.webp",
			},
		},
		{
			alt: "digital domi's dashboard: mailers, scan mail and balance",
			caption: "dashboard",
			src: {
				dark: "/images/domi/domi_three_dark.webp",
				light: "/images/domi/domi_three.webp",
			},
		},
	],
	"fpv-labs": [
		{
			alt: "stera by fpv labs: collect multimodal data",
			caption: "capture home",
			src: {
				dark: "/images/fpv-labs/fpv_one_dark.webp",
				light: "/images/fpv-labs/fpv_one.webp",
			},
		},
		{
			alt: "stera's library: nothing in queue, and every uploaded session with its length",
			caption: "upload library",
			src: {
				dark: "/images/fpv-labs/fpv_five_dark.webp",
				light: "/images/fpv-labs/fpv_five.webp",
			},
		},
	],
	merlin: [
		{
			alt: "merlin's home: how can i help, with image, search and research shortcuts",
			caption: "home",
			src: {
				dark: "/images/merlin/merlin_two_dark.webp",
				light: "/images/merlin/merlin_two.webp",
			},
		},
		{
			alt: "merlin's model picker: claude, gemini, gpt and others with their costs",
			caption: "models",
			src: {
				dark: "/images/merlin/merlin_six_dark.webp",
				light: "/images/merlin/merlin_six.webp",
			},
		},
	],
	/* professor curious's screens exist in light only */
	zuai: [
		{
			alt: "professor curious: scan and clear your doubts, a solved geometry question",
			caption: "scan a doubt",
			src: "/images/zuai/zuai_one.webp",
		},
		{
			alt: "professor curious: learn one on one with the professor",
			caption: "the professor",
			src: "/images/zuai/zuai_two.webp",
		},
	],
	/* bullzeye and team black box have only their logos, no screens of the
	   work, so their rows show no preview */
};

export const workScreens = (slug: string): WorkScreen[] =>
	WORK_SCREENS[slug] ?? [];
