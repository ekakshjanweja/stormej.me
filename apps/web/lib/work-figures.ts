/* the numbers a case study's chapter turns on, shown large beside its
   words. each one is in that chapter's own text (content/work): change it
   there and here together */

interface Amount {
	label: string;
	/** its size against the other bar's, in the same unit */
	size: number;
	value: string;
}

export type ChapterFigure =
	/** what it was and what it became, as two bars drawn to scale */
	| { after: Amount; before: Amount; caption: string; kind: "drop" }
	/** one number that holds a mat on its own */
	| { caption: string; kind: "number"; value: string };

const FIGURES: Record<string, Record<string, ChapterFigure>> = {
	"fpv-labs": {
		architecture: {
			after: { label: "after", size: 1, value: "under 1%" },
			before: { label: "before", size: 6, value: "~6%" },
			caption: "crash rate",
			kind: "drop",
		},
		"hand-pose": {
			after: { label: "~1 kb a frame", size: 12, value: "~12 mb" },
			before: { label: "serialized bytes", size: 236, value: "~236 mb" },
			caption: "twenty minutes of footage, held in memory",
			kind: "drop",
		},
		"multi-device": {
			caption: "the target between two phones on one timeline",
			kind: "number",
			value: "1-2 ms",
		},
	},
	"team-black-box": {
		nlp: {
			caption: "better parsing on our test set",
			kind: "number",
			value: "~30%",
		},
	},
	zuai: {
		"shipping-features": {
			caption: "users on the app while i worked on it",
			kind: "number",
			value: "500k+",
		},
	},
};

export const chapterFigure = (
	slug: string,
	chapter: string
): ChapterFigure | undefined => FIGURES[slug]?.[chapter];
