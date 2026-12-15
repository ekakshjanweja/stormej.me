import type { Area } from "@stormej/design/areas";
import type { WorkImageAsset } from "@/lib/types/types";
import { listProjects, type ProjectCover } from "./projects";

/* what the home shows of the work, by hand: three projects as features
   (ekaksh: "for projects only keep burrow umber and aarthiqai on
   homepage"), and the screens a role shows on hover in the work ledger.
   each feature's media is its project's cover in the content file (one
   path to swap, the frame doesn't move); here is only which three, in
   what order, and the ink of each one's mat so the three don't look
   alike */

const FEATURED: { ink: Exclude<Area, "pencil">; slug: string }[] = [
	{ ink: "work", slug: "umber" },
	{ ink: "trove", slug: "burrow" },
	{ ink: "blog", slug: "aarthiqai" },
];

export interface Feature {
	/** the project's own colour, behind its first letter when it has no icon */
	accent?: string;
	cover: Exclude<ProjectCover, { kind: "youtube" }>;
	href: string;
	icon?: string;
	ink: Exclude<Area, "pencil">;
	kind: string;
	line: string;
	name: string;
	slug: string;
	year?: number;
}

/** the featured projects with their words from content. one whose page is
    gone, or that has no film or still for a cover, drops out */
export function listFeatures(): Feature[] {
	const projects = new Map(listProjects().map((p) => [p.slug, p]));
	return FEATURED.flatMap(({ ink, slug }) => {
		const project = projects.get(slug);
		const cover = project?.cover;
		if (!(project && cover) || cover.kind === "youtube") {
			return [];
		}
		return [
			{
				accent: project.accent,
				cover,
				href: project.url,
				icon: project.icon,
				ink,
				kind: project.kind ?? "project",
				line: project.subtitle ?? project.description ?? "",
				name: project.title,
				slug,
				year: project.year,
			},
		];
	});
}

export const FEATURED_SLUGS = new Set(FEATURED.map((item) => item.slug));

/** a role's app as it looks, shown when its row in the work ledger is
    pointed at or focused */
export interface WorkScreen {
	alt: string;
	caption: string;
	src: WorkImageAsset;
}

const WORK_SCREENS: Record<string, WorkScreen[]> = {
	bullzeye: [
		{
			alt: "bullzeye's play screen: read the 4th, five putts through the 3rd, and read this green",
			caption: "play",
			src: {
				dark: "/images/bullzeye/bullzeye_play_dark.webp",
				light: "/images/bullzeye/bullzeye_play.webp",
			},
		},
		{
			alt: "bullzeye's round card: five putts over three holes, one-putts and each hole's first putt",
			caption: "the card",
			src: {
				dark: "/images/bullzeye/bullzeye_card_dark.webp",
				light: "/images/bullzeye/bullzeye_card.webp",
			},
		},
	],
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
	/* team black box has only its logo, no screens of the work, so its row
	   shows no preview */
};

export const workScreens = (slug: string): WorkScreen[] =>
	WORK_SCREENS[slug] ?? [];
