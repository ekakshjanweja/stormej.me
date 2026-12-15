import type { Area } from "@stormej/design/areas";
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
