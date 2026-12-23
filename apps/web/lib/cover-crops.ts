import type { CSSProperties } from "react";

/** which part of a cover fills its frame: how much closer, and the point
    that stays put, 0 to 1 across and down */
interface Crop {
	x: number;
	y: number;
	zoom: number;
}

interface CoverCrops {
	/** where the cover is large */
	full?: Crop;
	/** on a small card: one part of it, at a size that reads */
	small?: Crop;
}

/* measured on the covers themselves: a new cover needs its crop checked.
   umber's film holds its app inside black margins with a line of text under
   it, and never moves it, so the full crop is the app's own window */
const CROPS: Record<string, CoverCrops> = {
	burrow: { small: { x: 0.31, y: 0.17, zoom: 2.4 } },
	umber: {
		full: { x: 0.502, y: 0.145, zoom: 1.26 },
		small: { x: 0.38, y: 0.63, zoom: 3 },
	},
};

/** the style that sets a frame's crop (.cropped, site.css), when it has one */
export function cropFor(
	slug: string,
	size: keyof CoverCrops
): CSSProperties | undefined {
	const crop = CROPS[slug]?.[size];
	return crop
		? ({
				"--crop-x": crop.x,
				"--crop-y": crop.y,
				"--crop-zoom": crop.zoom,
			} as CSSProperties)
		: undefined;
}
