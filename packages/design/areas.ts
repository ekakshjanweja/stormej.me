/* the seven parts of the site, each with its own marker ink. the ink is a
   class (`a-<area>`) that sets `--c`; everything inside reads `--c`.
   `pencil` is the grey for pages that belong to no area */

export type Area =
	| "work"
	| "projects"
	| "blog"
	| "publication"
	| "trove"
	| "watch"
	| "about"
	| "pencil";

export interface AreaLink {
	/** index page on stormej.me */
	href: string;
	id: Exclude<Area, "pencil">;
	label: string;
}

/** in reading order: the contents, the thumb index and the colophon follow it */
export const AREAS: readonly AreaLink[] = [
	{ href: "/work", id: "work", label: "work" },
	{ href: "/projects", id: "projects", label: "projects" },
	{ href: "/blog", id: "blog", label: "blog" },
	{ href: "/publications", id: "publication", label: "publication" },
	{ href: "/trove", id: "trove", label: "trove" },
	{ href: "/watch", id: "watch", label: "watch" },
	{ href: "/about", id: "about", label: "about" },
];

/** the five in the header, the rest are a key or the colophon away */
export const NAV_AREAS: readonly Exclude<Area, "pencil">[] = [
	"work",
	"projects",
	"blog",
	"trove",
	"about",
];

const PREFIXES: readonly [string, Area][] = [
	["/work", "work"],
	["/projects", "projects"],
	["/blog", "blog"],
	["/publications", "publication"],
	["/trove", "trove"],
	["/watch", "watch"],
	["/about", "about"],
];

/** the area a path belongs to; gear, experiments, vault, legal and 404 are pencil */
export function areaForPath(pathname: string | null | undefined): Area {
	if (!pathname) {
		return "pencil";
	}
	for (const [prefix, area] of PREFIXES) {
		if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
			return area;
		}
	}
	return "pencil";
}

/** the class that hands an area's ink to everything inside it */
export const inkClass = (area: Area) => `a-${area}`;
