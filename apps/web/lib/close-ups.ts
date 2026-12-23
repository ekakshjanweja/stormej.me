import type { WorkImageAsset } from "@/lib/types/types";

/* the parts of a project's own screenshots worth reading up close, in the
   screenshot's pixels. a screenshot that changes needs its boxes checked */

interface Picture {
	src: WorkImageAsset;
	width: number;
}

interface Box {
	height: number;
	width: number;
	x: number;
	y: number;
}

export interface CloseUp {
	alt: string;
	box: Box;
	/** a phone shows less of it, still at a size that reads */
	phone?: Box;
	picture: Picture;
}

const EDITOR: Picture = {
	src: {
		dark: "/images/umber/cut-dark.webp",
		light: "/images/umber/cut-light.webp",
	},
	width: 2000,
};

interface ProjectCloseUps {
	/** what a spread shows in place of the whole screen, by its label */
	spreads: Record<string, CloseUp[]>;
	/** what stands over a step, by its heading's id */
	steps: Record<string, CloseUp[]>;
}

const CLOSE_UPS: Record<string, ProjectCloseUps> = {
	umber: {
		spreads: {
			"the footage": [
				{
					alt: "umber's footage panel: nine clips, each with its length",
					box: { height: 684, width: 480, x: 1500, y: 82 },
					picture: EDITOR,
				},
				{
					alt: "the reel in umber's preview, its caption over the shot",
					box: { height: 542, width: 1396, x: 46, y: 2 },
					phone: { height: 542, width: 560, x: 465, y: 2 },
					picture: EDITOR,
				},
				{
					alt: "umber's prompt: ask umber to change anything, e.g. make the hook faster",
					box: { height: 174, width: 1396, x: 46, y: 1150 },
					phone: { height: 174, width: 660, x: 46, y: 1150 },
					picture: EDITOR,
				},
			],
		},
		steps: {
			"keep-control-of-the-edit": [
				{
					alt: "umber's timeline: text, overlays, clips, captions, music, voice and sounds, each on its own row",
					box: { height: 576, width: 1418, x: 30, y: 558 },
					phone: { height: 576, width: 776, x: 30, y: 558 },
					picture: EDITOR,
				},
			],
		},
	},
};

export const closeUpsFor = (slug: string) => CLOSE_UPS[slug];
