// The stormej video's sound map: the music's shape from timing.ts, and each effect on the frame its picture event
// happens. Rendered with `npm run audio src/stormej`.
import {BPM, BRIGHT, DROP, END, FAIL_1, FAIL_2, FOUND, FPS, FRAMES, HUE, MEASURE, OPEN, RETRY, RETURN, SCENES, SWEEP, TYPE} from '../timing.ts';

export const MUSIC = {fps: FPS, bpm: BPM, frames: FRAMES, drop: DROP, end: END, key: 'D minor', preset: 'punchy'};

/** The finger lands this many frames into each drag (LAND in video.tsx). */
const LAND = 6;

export const SFX = [
  // The gap is measured; the app says no, twice.
  {name: 'ping', at: [MEASURE[1]], level: -37},
  {name: 'tick', at: [FAIL_1, FAIL_2], level: -35},
  // Every press and every drag starting.
  {name: 'press', at: [RETRY, HUE[0] + LAND, BRIGHT[0] + LAND, SWEEP[0] + LAND, OPEN], level: -35},
  // The turn: the light is found.
  {name: 'chime', at: [FOUND], level: -32},
  {name: 'land', at: [SCENES.site[0]], level: -34},
  // One soft tick per typed character of the domain on the end card.
  {name: 'letter', at: Array.from({length: 10}, (_, i) => TYPE + 3 * (i + 1)), level: -41},
  // The chip that was still searching turns over to found.
  {name: 'flip', at: [RETURN + 9], level: -38},
  {name: 'thump', at: [END], level: -31},
];
