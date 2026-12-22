import type { WorkImageAsset } from "@/lib/types/types";

/** a picture of a piece in use, taken from its own live demo, and the tile
    it fills on the trove's wall */
export interface TroveStill {
	alt: string;
	shape: "tall" | "wide" | "half" | "third";
	src: WorkImageAsset;
}

const still = (
	slug: string,
	shape: TroveStill["shape"],
	alt: string
): [string, TroveStill] => [
	slug,
	{
		alt,
		shape,
		src: {
			dark: `/trove/stills/${slug}-dark.webp`,
			light: `/trove/stills/${slug}-light.webp`,
		},
	},
];

const STILLS = new Map<string, TroveStill>([
	still("app-bottom-sheet", "tall", "a sheet of saved filters, open"),
	still("app-header", "wide", "a header with a wordmark and round actions"),
	still("app-dialog", "half", "a dialog asking to delete a workout"),
	still("app-popup", "half", "a menu open under its button"),
	still("app-text-field", "third", "an email field with a helper line"),
	still("app-button", "third", "a continue button"),
	still("app-toast", "third", "a toast saying changes saved"),
]);

export const troveStill = (slug: string) => STILLS.get(slug);
