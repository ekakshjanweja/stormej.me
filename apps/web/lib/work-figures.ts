/* what a case study's chapter turns on, drawn beside its words. every number
   and step here is in that chapter's own text (content/work): change it
   there and here together */

export interface Amount {
	label: string;
	/** its size against the other bar's, in the same unit */
	size: number;
	value: string;
}

export type ChapterFigure =
	/** what it was and what it became, as two bars drawn to scale */
	| { after: Amount; before: Amount; caption: string; kind: "drop" }
	/** one number that holds a mat on its own */
	| { caption: string; kind: "number"; value: string }
	/** a file sent in parts, cut off once and picked up from there */
	| { caption: string; kind: "parts"; value: string }
	/** two streams that carry the same thing */
	| { caption: string; kind: "twins"; rows: [string, string] }
	/** what a thing goes through, in order */
	| { kind: "steps"; steps: string[] };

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
		"live-stream": {
			caption: "byte-identical, with someone watching or without",
			kind: "twins",
			rows: ["written to disk", "seen on the laptop"],
		},
		"multi-device": {
			caption: "the target between two phones on one timeline",
			kind: "number",
			value: "1-2 ms",
		},
		privacy: {
			kind: "steps",
			steps: [
				"blur to a temp file",
				"verify it",
				"atomic replace",
				"then the marker",
			],
		},
		shipping: {
			caption: "cut off, then picked up where it stopped",
			kind: "parts",
			value: "10gb+",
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
