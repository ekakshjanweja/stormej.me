/* the standard layout's sounds: paper, pen and a few soft notes, made on the
   spot with web audio (no files, nothing licensed). what a visitor presses
   answers, and what they point at answers more quietly
   (components/site/interface-sound.tsx picks which). never on load, never
   on scroll, and never over a film that is playing with sound.

   sound is off until the visitor turns it on with the header's switch. the
   choice is kept under strip's key and in its shape (lib/strip/sfx.ts), so
   both layouts share one sound setting. the levels sit beside strip's, so
   switching layouts doesn't change how loud the site is. */

export const SOUND_KEY = "lab:sfx";
/** fired on this tab when the setting changes (storage only fires on others) */
export const SOUND_EVENT = "stormej:sound";

export type Sound =
	| "dark"
	| "light"
	| "jump"
	| "tab"
	| "copy"
	| "hover"
	| "row"
	| "nav"
	| "day"
	| "tap"
	| "press"
	| "go"
	| "leave"
	| "open"
	| "close"
	| "older"
	| "newer"
	| "key"
	| "pick"
	| "on"
	| "off"
	| "snake-start"
	| "snake-turn"
	| "snake-bite"
	| "snake-crash"
	| "snake-best";

/** the theme switch, as a pair: falling into dark, rising into light. three
    candidates live on /dev/sounds; THEME_SWITCH is the one the site plays */
export type ThemeSwitch = "lamp" | "page" | "click";
export const THEME_SWITCH: ThemeSwitch = "lamp";

/** every sound the site makes, and where: /dev/sounds lists it. one with
    `steps` is a run of notes, and plays them all there */
export const SOUNDS: {
	name: string;
	sound: Sound;
	steps?: number;
	where: string;
}[] = [
	{ name: "two notes up", sound: "on", where: "the sound switch, turned on" },
	{
		name: "two notes down",
		sound: "off",
		where: "the sound switch, turned off",
	},
	{
		name: "nav notes",
		sound: "nav",
		steps: 5,
		where: "the pointer reaching a tab in the header, a note for each",
	},
	{
		name: "page turn",
		sound: "go",
		where: "a link to another page here",
	},
	{
		name: "page out",
		sound: "leave",
		where: "a link that leaves the site, or starts an email",
	},
	{ name: "key press", sound: "press", where: "a primary button" },
	{ name: "tap", sound: "tap", where: "any other button" },
	{
		name: "open",
		sound: "open",
		where: "search, the shortcuts sheet, a file's code",
	},
	{ name: "close", sound: "close", where: "the same things closing" },
	{ name: "keystroke", sound: "key", where: "typing in search" },
	{
		name: "row tick",
		sound: "pick",
		where: "the arrow keys moving through search results",
	},
	{
		name: "a year back",
		sound: "older",
		where: "the github graph going to an older year",
	},
	{
		name: "a year on",
		sound: "newer",
		where: "the github graph going to a newer year",
	},
	{
		name: "a day",
		sound: "day",
		steps: 5,
		where: "the pointer on a day of the github graph, higher for a busier one",
	},
	{
		name: "card lift",
		sound: "row",
		where: "the pointer reaching a role, a project, a post or a film",
	},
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
		where: "the paper tint changing",
	},
	{
		name: "stamp",
		sound: "copy",
		where: "copying in trove (a prompt, a file)",
	},
	{
		name: "pencil graze",
		sound: "hover",
		where: "the pointer reaching any other link or button",
	},
	{
		name: "snake, uncapped",
		sound: "snake-start",
		where: "snake starting or going on",
	},
	{
		name: "snake, a turn",
		sound: "snake-turn",
		where: "snake taking a turn",
	},
	{
		name: "snake, a bite",
		sound: "snake-bite",
		where: "snake eating an ink, a little higher with every one",
	},
	{
		name: "snake, a crash",
		sound: "snake-crash",
		where: "snake running into a wall or itself",
	},
	{
		name: "snake, a new best",
		sound: "snake-best",
		where: "snake ending on a new best",
	},
];

const FLOOR = 0.0001;
/** five notes any order of which sounds like a tune: c d e g a */
const SCALE_HZ = [523.25, 587.33, 659.25, 783.99, 880] as const;
/** noise is retuned by up to this much each time, so a repeat isn't a copy */
const NOISE_DRIFT = 0.08;
/** snake's bite starts here and climbs an octave over this many inks */
const BITE_HZ = 520;
const BITE_OCTAVE = 24;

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
	filter.frequency.value =
		frequency * (1 + (Math.random() * 2 - 1) * NOISE_DRIFT);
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

/** a low body with its octave over it: small speakers can't play the low
    note, and the octave is what they're heard by */
function thump(
	from: number,
	to: number,
	duration: number,
	level: number,
	delay = 0
): void {
	tone(from, to, duration, level, delay);
	tone(from * 2, to * 2, duration * 0.7, level * 0.45, delay);
}

/** a plucked note: a quick attack, a soft ring, its octave gone first */
function pluck(note: number, duration: number, level: number, delay = 0): void {
	tone(note, note * 0.997, duration, level, delay);
	tone(note * 2, note * 2, duration * 0.3, level * 0.3, delay);
}

/* the theme switch: short, soft and low, under 120 ms. no tone you could
   mistake for a notification: a noise burst for the contact and a low body
   whose pitch falls into dark and rises into light */
function themeSwitch(to: "dark" | "light", candidate: ThemeSwitch): void {
	const down = to === "dark";
	switch (candidate) {
		/* a lamp's switch: a dry click, then a low thump */
		case "lamp":
			brush(0.018, 2200, 1.1, 0.3);
			thump(down ? 190 : 130, down ? 130 : 190, 0.09, 0.24, 0.008);
			break;
		/* a page laid down: a short soft hush with a low body under it */
		case "page":
			brush(0.07, down ? 900 : 1300, 0.7, 0.24, 0, "lowpass");
			thump(down ? 170 : 120, down ? 120 : 170, 0.09, 0.18);
			break;
		/* two soft clicks, stepping down or up */
		case "click":
			brush(0.01, down ? 2600 : 1700, 1.3, 0.28);
			brush(0.01, down ? 1700 : 2600, 1.3, 0.24, 0.035);
			thump(down ? 180 : 140, down ? 140 : 180, 0.05, 0.14, 0.03);
			break;
		default:
			break;
	}
}

const RENDER: Record<
	Exclude<Sound, "dark" | "light">,
	(step: number) => void
> = {
	/* a drawer closing: the open's note, falling */
	close: () => {
		brush(0.02, 1700, 1, 0.12);
		tone(400, 250, 0.09, 0.16);
	},
	/* a rubber stamp: a low soft press and its tick */
	copy: () => {
		thump(220, 150, 0.11, 0.26);
		brush(0.016, 3800, 1.2, 0.26, 0.02);
	},
	/* a day on the graph: a quiet day is a graze, a busy one a note */
	day: (step) => {
		if (step === 0) {
			brush(0.01, 4600, 1.8, 0.08);
			return;
		}
		pluck(noteAt(step), 0.12, 0.035 + step * 0.01);
	},
	/* a page turned: paper lifting, then laid down */
	go: () => {
		brush(0.07, 2600, 0.9, 0.16);
		brush(0.05, 1300, 0.9, 0.2, 0.045);
		tone(240, 190, 0.06, 0.08, 0.05);
	},
	/* a pencil just grazing the paper: the quietest thing the site says */
	hover: () => brush(0.014, 5200, 1.6, 0.13),
	/* a pen tapped on the desk */
	jump: () => {
		brush(0.02, 3200, 1.2, 0.3);
		tone(820, 640, 0.05, 0.13);
	},
	/* a soft keystroke */
	key: () => {
		brush(0.014, 2600, 1.4, 0.2);
		tone(190, 160, 0.03, 0.06);
	},
	/* a sheet sent off: paper, and a note going up after it */
	leave: () => {
		brush(0.06, 2400, 0.9, 0.16);
		tone(520, 780, 0.09, 0.1, 0.03);
	},
	/* one of the five tabs, plucked */
	nav: (step) => pluck(noteAt(step), 0.3, 0.09),
	/* the graph's year stepping: two ticks, up or down */
	newer: () => {
		tone(440, 440, 0.05, 0.12);
		tone(587, 587, 0.07, 0.12, 0.05);
	},
	off: () => {
		pluck(SCALE_HZ[3], 0.12, 0.13);
		pluck(SCALE_HZ[0], 0.2, 0.13, 0.08);
	},
	older: () => {
		tone(587, 587, 0.05, 0.12);
		tone(440, 440, 0.07, 0.12, 0.05);
	},
	on: () => {
		pluck(SCALE_HZ[0], 0.12, 0.13);
		pluck(SCALE_HZ[3], 0.24, 0.13, 0.08);
	},
	/* a drawer opening */
	open: () => {
		brush(0.02, 2200, 1, 0.12);
		tone(270, 430, 0.1, 0.16);
	},
	pick: () => brush(0.01, 3800, 1.6, 0.18),
	/* a deep key, for the buttons that matter */
	press: () => {
		brush(0.014, 2800, 1.2, 0.3);
		thump(260, 180, 0.08, 0.2);
	},
	/* a card lifted off the table */
	row: () => {
		brush(0.018, 3000, 1.2, 0.08);
		tone(330, 440, 0.09, 0.07);
	},
	/* snake: three notes up, for a new best */
	"snake-best": () => {
		pluck(SCALE_HZ[2], 0.12, 0.16);
		pluck(SCALE_HZ[3], 0.12, 0.16, 0.09);
		pluck(SCALE_HZ[0] * 2, 0.32, 0.16, 0.18);
	},
	/* snake: a dot of ink, its note climbing with every one eaten */
	"snake-bite": (step) => {
		const pitch = BITE_HZ * 2 ** (Math.min(step, BITE_OCTAVE) / BITE_OCTAVE);
		brush(0.01, 4200, 1.4, 0.2);
		tone(pitch, pitch * 1.25, 0.07, 0.15);
	},
	/* snake: a low thump and the pen dropped */
	"snake-crash": () => {
		brush(0.06, 700, 0.8, 0.3, 0, "lowpass");
		thump(200, 80, 0.24, 0.3);
	},
	/* snake: a pen uncapped, two ticks stepping up */
	"snake-start": () => {
		brush(0.01, 3000, 1.3, 0.26);
		tone(440, 660, 0.08, 0.14, 0.03);
	},
	/* snake: a nib's flick */
	"snake-turn": () => brush(0.008, 5600, 1.8, 0.12),
	/* a marker's cap clicking shut */
	tab: () => {
		brush(0.012, 4800, 1.4, 0.3);
		brush(0.014, 3400, 1.4, 0.26, 0.045);
	},
	/* a button's click */
	tap: () => {
		brush(0.014, 3400, 1.3, 0.28);
		tone(320, 260, 0.03, 0.07);
	},
};

function noteAt(step: number): number {
	return SCALE_HZ[step % SCALE_HZ.length] ?? SCALE_HZ[0];
}

function render(sound: Sound, candidate: ThemeSwitch, step: number): void {
	if (sound === "dark" || sound === "light") {
		themeSwitch(sound, candidate);
		return;
	}
	RENDER[sound](step);
}

/** a film or a song playing out loud: the interface stays quiet under it */
function mediaIsAudible(): boolean {
	return Array.from(
		document.querySelectorAll<HTMLMediaElement>("audio, video")
	).some(
		(media) => !(media.paused || media.ended || media.muted) && media.volume > 0
	);
}

let lastPlayed = Number.NEGATIVE_INFINITY;

/** whether anything has sounded since `time` (performance.now()), so a click
    that already answered with a sound of its own doesn't get a second */
export function hasSoundedSince(time: number): boolean {
	return lastPlayed >= time;
}

/** play a sound if the visitor turned sound on. /dev/sounds passes
    `audition` to play it regardless, and a candidate for the theme pair;
    `step` picks the note of a sound that has several: the tab in the header,
    a day's level, how many inks snake has eaten */
export function playSound(
	sound: Sound,
	{
		audition = false,
		candidate = THEME_SWITCH,
		step = 0,
	}: { audition?: boolean; candidate?: ThemeSwitch; step?: number } = {}
): void {
	if (document.visibilityState !== "visible") {
		return;
	}
	if (!audition && (!readSoundOn() || mediaIsAudible())) {
		return;
	}
	lastPlayed = performance.now();
	try {
		const { context: c } = audio();
		if (c.state === "suspended") {
			c.resume().catch(() => undefined);
		}
		render(sound, candidate, step);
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

/** a sound for looking around rather than deciding: only once a gesture has
    woken audio, so moving the pointer never starts sound on its own */
export function playAmbientSound(sound: Sound, step = 0): void {
	if (context?.state !== "running") {
		return;
	}
	playSound(sound, { step });
}
