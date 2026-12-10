/* the stormej identity (direction 1 of 6, "split tile", from the logo work
   on the brand/identity-on-unified-redesign branch). the mark is one path on
   a 48 unit grid: a 40 unit tile with a 10 unit corner, cut by the bolt,
   the right half slipped 4 units down. the header draws the same path as a
   mask (.brand-mark in packages/design/site.css) */

export const MARK_PATH =
	"M29.29 2 15.5 27H25L16.85 42H14C8.48 42 4 37.52 4 32V12C4 6.48 8.48 2 14 2ZM19.71 46 33.5 21H24L32.15 6H42C43.26 7.67 44 9.75 44 12V36C44 41.52 39.52 46 34 46Z";

export const MARK_GRID = 48;

export interface BrandFile {
	/** one file per colour or size, in public/brand */
	files: { href: string; label: string }[];
	/** what it is, as the label in the list */
	label: string;
}

const svgs = (name: string) =>
	(["ink", "black", "reversed"] as const).map((tone) => ({
		href: `/brand/stormej-${name}-${tone}.svg`,
		label: tone,
	}));

export const BRAND_FILES: BrandFile[] = [
	{ files: svgs("mark"), label: "mark, svg" },
	{ files: svgs("lockup"), label: "lockup, svg" },
	{ files: svgs("lockup-stacked"), label: "stacked lockup, svg" },
	{ files: svgs("wordmark"), label: "wordmark, svg" },
	{
		files: [1024, 512, 180].map((size) => ({
			href: `/brand/stormej-mark-${size}.png`,
			label: `${size}px`,
		})),
		label: "mark, png",
	},
	{
		files: [{ href: "/brand/stormej-lockup-1600.png", label: "1600px" }],
		label: "lockup, png",
	},
];

export const BRAND_FILM = {
	poster: "/brand/stormej-film-poster.jpg",
	src: "/brand/stormej-film.mp4",
} as const;
