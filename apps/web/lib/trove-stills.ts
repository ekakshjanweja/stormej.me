import type { WorkImageAsset } from "@/lib/types/types";

/** a picture of a piece in use, cut out of its own live demo, and the tile
    it stands on in the trove's wall */
export interface TroveStill {
	alt: string;
	/** how much of its tile's width it takes */
	fill: number;
	shape: "tall" | "wide" | "half" | "third";
	src: WorkImageAsset;
}

const still = (
	slug: string,
	shape: TroveStill["shape"],
	fill: number,
	alt: string
): [string, TroveStill] => [
	slug,
	{
		alt,
		fill,
		shape,
		src: {
			dark: `/trove/stills/${slug}-dark.webp`,
			light: `/trove/stills/${slug}-light.webp`,
		},
	},
];

const STILLS = new Map<string, TroveStill>([
	still("app-bottom-sheet", "tall", 0.94, "a sheet of saved filters, open"),
	still(
		"app-header",
		"wide",
		0.88,
		"a header with a wordmark and round actions"
	),
	still("app-dialog", "half", 0.86, "a dialog asking to delete a workout"),
	still("app-popup", "half", 0.4, "a menu of four actions, open"),
	still("app-text-field", "third", 0.84, "an email field with a helper line"),
	still("app-button", "third", 0.84, "a continue button"),
	still("app-toast", "third", 0.62, "a toast saying changes saved"),
]);

export const troveStill = (slug: string) => STILLS.get(slug);
