/* the site's few sounds: paper and pen, made on the spot with web audio
   (no files, nothing licensed). each answers a real action: the theme
   turning like a page, a shortcut's pen tap, a thumb tab's click, a copy's
   stamp. a hover gets the quietest of them, a pencil grazing the paper,
   as strip's hovers do. never on load.

   sound is off until the visitor turns it on with the header's switch. the
   choice is kept under strip's key and in its shape (apps/lab/lib/sfx.ts),
   so stormej.me and strip share one sound setting. */

export const SOUND_KEY = "lab:sfx";
/** fired on this tab when the setting changes (storage only fires on others) */
export const SOUND_EVENT = "stormej:sound";

export type Sound = "dark" | "light" | "jump" | "tab" | "copy" | "hover";

/** the theme switch, as a pair: falling into dark, rising into light. three
    candidates live on /dev/sounds; THEME_SWITCH is the one the site plays */
export type ThemeSwitch = "lamp" | "page" | "click";
export const THEME_SWITCH: ThemeSwitch = "lamp";

/** every sound the site makes, and where: /dev/sounds lists it */
export const SOUNDS: { sound: Sound; name: string; where: string }[] = [
	{
		name: "into dark",
		sound: "dark",
		where: "the theme switch, or t, going dark",
	},
	{
		name: "into light",
		sound: "light",
		where: "the theme switch, or t, going light",
	},
	{
		name: "pen tap",
		sound: "jump",
		where: "a keyboard shortcut jumping to an area",
	},
	{
		name: "marker cap",
		sound: "tab",
		where: "a thumb index tab; the sound switch turned on",
	},
	{
		name: "stamp",
		sound: "copy",
		where: "copying in trove (a prompt, a file)",
	},
	{
		name: "pencil graze",
		sound: "hover",
		where: "the pointer reaching a link or button",
	},
];

const FLOOR = 0.0001;
const MASTER = 0.5;

export function readSoundOn(): boolean {
	try {
		const saved: unknown = JSON.parse(
			localStorage.getItem(SOUND_KEY) ?? "null"
		);
		return (
			typeof saved === "object" &&
			saved !== null &&
			"enabled" in saved &&
			saved.enabled === true
		);
	} catch {
		return false;
	}
}

export function saveSoundOn(on: boolean): void {
	try {
		localStorage.setItem(SOUND_KEY, JSON.stringify({ enabled: on, volume: 1 }));
	} catch {
		// the switch still works for this visit without storage
	}
	window.dispatchEvent(new Event(SOUND_EVENT));
}

let context: AudioContext | null = null;
let output: GainNode | null = null;
let noise: AudioBuffer | null = null;

function audio(): {
	context: AudioContext;
	output: GainNode;
	noise: AudioBuffer;
} {
	if (!(context && output && noise)) {
		context = new AudioContext({ latencyHint: "interactive" });
		output = context.createGain();
		output.gain.value = MASTER;
		output.connect(context.destination);
		noise = context.createBuffer(
			1,
			context.sampleRate * 0.4,
			context.sampleRate
		);
		const samples = noise.getChannelData(0);
		for (const [index] of samples.entries()) {
			samples[index] = Math.random() * 2 - 1;
		}
	}
	return { context, noise, output };
}

/** filtered noise: paper, a pen's nib, a cap. lowpass for something laid
    down, bandpass for a click */
function brush(
	duration: number,
	frequency: number,
	q: number,
	level: number,
	delay = 0,
	type: BiquadFilterType = "bandpass"
): void {
	const { context: c, noise: buffer, output: out } = audio();
	const at = c.currentTime + delay;
	const source = c.createBufferSource();
	source.buffer = buffer;
	const filter = c.createBiquadFilter();
	filter.type = type;
	filter.frequency.value = frequency;
	filter.Q.value = q;
	const envelope = c.createGain();
	envelope.gain.setValueAtTime(FLOOR, at);
	envelope.gain.exponentialRampToValueAtTime(level, at + 0.004);
	envelope.gain.exponentialRampToValueAtTime(FLOOR, at + duration);
	source.connect(filter).connect(envelope).connect(out);
	source.start(at, Math.random() * 0.2, duration + 0.02);
}

/** a short soft body under the noise */
function tone(
	from: number,
	to: number,
	duration: number,
	level: number,
	delay = 0
): void {
	const { context: c, output: out } = audio();
	const at = c.currentTime + delay;
	const voice = c.createOscillator();
	voice.type = "triangle";
	voice.frequency.setValueAtTime(from, at);
	voice.frequency.exponentialRampToValueAtTime(to, at + duration);
	const envelope = c.createGain();
	envelope.gain.setValueAtTime(FLOOR, at);
	envelope.gain.exponentialRampToValueAtTime(level, at + 0.005);
	envelope.gain.exponentialRampToValueAtTime(FLOOR, at + duration);
	voice.connect(envelope).connect(out);
	voice.start(at);
	voice.stop(at + duration + 0.02);
}

/* the theme switch: short, soft and low, under 120 ms and quieter than
   the rest. no tone you could mistake for a notification: a noise burst
   for the contact and a low body whose pitch falls into dark and rises
   into light */
function themeSwitch(to: "dark" | "light", candidate: ThemeSwitch): void {
	const down = to === "dark";
	switch (candidate) {
		/* a lamp's switch: a dry click, then a low thump */
		case "lamp":
			brush(0.018, 2200, 1.1, 0.07);
			tone(down ? 150 : 105, down ? 105 : 150, 0.075, 0.06, 0.008);
			break;
		/* a page laid down: a short soft hush with a low body under it */
		case "page":
			brush(0.07, down ? 900 : 1300, 0.7, 0.06, 0, "lowpass");
			tone(down ? 130 : 95, down ? 95 : 130, 0.09, 0.045);
			break;
		/* two soft clicks, stepping down or up */
		case "click":
			brush(0.01, down ? 2600 : 1700, 1.3, 0.06);
			brush(0.01, down ? 1700 : 2600, 1.3, 0.05, 0.035);
			tone(down ? 140 : 110, down ? 110 : 140, 0.05, 0.035, 0.03);
			break;
		default:
			break;
	}
}

function render(sound: Sound, candidate: ThemeSwitch): void {
	switch (sound) {
		case "dark":
		case "light":
			themeSwitch(sound, candidate);
			break;
		/* a pen tapped on the desk */
		case "jump":
			brush(0.02, 3200, 1.2, 0.14);
			tone(820, 640, 0.045, 0.035);
			break;
		/* a marker's cap clicking shut */
		case "tab":
			brush(0.012, 4800, 1.4, 0.13);
			brush(0.014, 3400, 1.4, 0.1, 0.045);
			break;
		/* a rubber stamp: a low soft press and its tick */
		case "copy":
			tone(210, 150, 0.1, 0.1);
			brush(0.016, 3800, 1.2, 0.08, 0.02);
			break;
		/* a pencil just grazing the paper: the quietest thing the site says */
		case "hover":
			brush(0.014, 5200, 1.6, 0.035);
			break;
		default:
			break;
	}
}

/** play a sound if the visitor turned sound on. /dev/sounds passes
    `audition` to play it regardless, and a candidate for the theme pair */
export function playSound(
	sound: Sound,
	{
		audition = false,
		candidate = THEME_SWITCH,
	}: { audition?: boolean; candidate?: ThemeSwitch } = {}
): void {
	if (!(audition || readSoundOn()) || document.visibilityState !== "visible") {
		return;
	}
	try {
		const { context: c } = audio();
		if (c.state === "suspended") {
			c.resume().catch(() => undefined);
		}
		render(sound, candidate);
	} catch {
		// no audio here (blocked, or no web audio): the action stands on its own
	}
}

/** wake audio on a real gesture (a click, a key), if sound is on: browsers
    only let a page start sound after one, so hovers wait for this */
export function wakeSound(): void {
	if (!readSoundOn()) {
		return;
	}
	try {
		const { context: c } = audio();
		if (c.state === "suspended") {
			c.resume().catch(() => undefined);
		}
	} catch {
		// no audio here: the hovers stay quiet
	}
}

/** the hover's sound: only once a gesture has woken audio, so looking
    around never starts sound on its own */
export function playHoverSound(): void {
	if (context?.state !== "running") {
		return;
	}
	playSound("hover");
}
