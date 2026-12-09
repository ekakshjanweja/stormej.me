/* the site's few sounds: paper and pen, made on the spot with web audio
   (no files, nothing licensed). each answers a real action: the theme
   turning like a page, a shortcut's pen tap, a thumb tab's click, a copy's
   stamp. never on hover, never on load.

   sound is off until the visitor turns it on with the header's switch. the
   choice is kept under strip's key and in its shape (apps/lab/lib/sfx.ts),
   so stormej.me and its experiments share one sound setting. */

export const SOUND_KEY = "lab:sfx";
/** fired on this tab when the setting changes (storage only fires on others) */
export const SOUND_EVENT = "stormej:sound";

export type Sound = "page" | "jump" | "tab" | "copy";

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

/** filtered noise: paper, a pen's nib, a cap */
function brush(
	duration: number,
	frequency: number,
	q: number,
	level: number,
	delay = 0
): void {
	const { context: c, noise: buffer, output: out } = audio();
	const at = c.currentTime + delay;
	const source = c.createBufferSource();
	source.buffer = buffer;
	const filter = c.createBiquadFilter();
	filter.type = "bandpass";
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

export function playSound(sound: Sound): void {
	if (!readSoundOn() || document.visibilityState !== "visible") {
		return;
	}
	try {
		const { context: c } = audio();
		if (c.state === "suspended") {
			c.resume().catch(() => undefined);
		}
		switch (sound) {
			/* a page turning: a soft papery sweep, then its edge settling */
			case "page":
				brush(0.24, 1600, 0.5, 0.1);
				brush(0.08, 4200, 0.9, 0.04, 0.16);
				break;
			/* a pen tapped on the desk */
			case "jump":
				brush(0.02, 3200, 1.2, 0.2);
				tone(820, 640, 0.045, 0.04);
				break;
			/* a marker's cap clicking shut */
			case "tab":
				brush(0.012, 4800, 1.4, 0.18);
				brush(0.014, 3400, 1.4, 0.14, 0.045);
				break;
			/* a rubber stamp: a low soft press and its tick */
			case "copy":
				tone(210, 150, 0.1, 0.12);
				brush(0.016, 3800, 1.2, 0.1, 0.02);
				break;
			default:
				break;
		}
	} catch {
		// no audio here (blocked, or no web audio): the action stands on its own
	}
}
