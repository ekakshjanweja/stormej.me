import { listProjects, type ProjectCover } from "./projects";

/* what the home shows of the work, by hand: three projects as features
   (ekaksh: "for projects only keep burrow umber and aarthiqai on
   homepage"), and the screens a role shows on hover in the work ledger.
   each feature's media is its project's cover in the content file (one
   path to swap, the frame doesn't move); here is only which three, and in
   what order */

const FEATURED = ["umber", "burrow", "aarthiqai"];

export interface Feature {
	/** the project's own colour, behind its first letter when it has no icon */
	accent?: string;
	cover: Exclude<ProjectCover, { kind: "youtube" }>;
	href: string;
	icon?: string;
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
	return FEATURED.flatMap((slug) => {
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
				kind: project.kind ?? "project",
				line: project.subtitle ?? project.description ?? "",
				name: project.title,
				slug,
				year: project.year,
			},
		];
	});
}

export const FEATURED_SLUGS = new Set(FEATURED);
