// The stormej video's sound map: the music's shape from timing.ts, and each effect on the frame its picture event
// happens. Rendered with `npm run audio src/stormej`.
import {
	BPM,
	BRIGHT,
	DROP,
	END,
	FAIL_1,
	FAIL_2,
	FOUND,
	FPS,
	FRAMES,
	HUE,
	MEASURE,
	OPEN,
	RETRY,
	RETURN,
	SCENES,
	SWEEP,
	TYPE,
} from "../timing.ts";

export const MUSIC = {
	bpm: BPM,
	drop: DROP,
	end: END,
	fps: FPS,
	frames: FRAMES,
	key: "D minor",
	preset: "punchy",
};

/** The finger lands this many frames into each drag (LAND in video.tsx). */
const LAND = 6;

export const SFX = [
	// The gap is measured; the app says no, twice.
	{ at: [MEASURE[1]], level: -37, name: "ping" },
	{ at: [FAIL_1, FAIL_2], level: -35, name: "tick" },
	// Every press and every drag starting.
	{
		at: [RETRY, HUE[0] + LAND, BRIGHT[0] + LAND, SWEEP[0] + LAND, OPEN],
		level: -35,
		name: "press",
	},
	// The turn: the light is found.
	{ at: [FOUND], level: -32, name: "chime" },
	{ at: [SCENES.site[0]], level: -34, name: "land" },
	// One soft tick per typed character of the domain on the end card.
	{
		at: Array.from({ length: 10 }, (_, i) => TYPE + 3 * (i + 1)),
		level: -41,
		name: "letter",
	},
	// The chip that was still searching turns over to found.
	{ at: [RETURN + 9], level: -38, name: "flip" },
	{ at: [END], level: -31, name: "thump" },
];
