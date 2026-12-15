/* what a real action answers with: an action asks once, and this decides
   sound, a haptic tick, or both. sound is the visitor's choice (off until
   turned on, lib/sound.ts). haptics need no opt-in, since they only follow
   the visitor's own tap: on wherever the device has them, off with reduced
   motion. never on scroll, hover or load, never in a loop.

   where haptics work: navigator.vibrate (android chrome and firefox).
   safari on ios has no vibration api; from 17.4 a switch checkbox ticks
   when it toggles, so on ios a hidden one (out of the accessibility tree
   and the tab order, no layout) is toggled through its label instead.
   desktop browsers have neither, and do nothing. */

import { playSound, type Sound } from "./sound";

export type Action =
	| "dark"
	| "light"
	| "jump"
	| "tab"
	| "copy"
	| "switch"
	| "press";

/** one short tick is 8 to 15 ms; "done" (a copy) is the one longer pattern */
export const HAPTICS: Partial<Record<Action, number | number[]>> = {
	copy: [10, 60, 14],
	dark: 12,
	light: 12,
	press: 8,
	switch: 10,
	tab: 8,
};

const SOUNDS: Partial<Record<Action, Sound>> = {
	copy: "copy",
	dark: "dark",
	jump: "jump",
	light: "light",
	switch: "tab",
	tab: "tab",
};

export interface HapticEnv {
	/** ios safari 17.4 and later: toggles a hidden switch, once */
	iosTick?: () => void;
	reducedMotion: boolean;
	vibrate?: (pattern: number | number[]) => boolean;
}

/** the haptic for an action in a given environment; true if one was asked for */
export function hapticWith(action: Action, env: HapticEnv): boolean {
	const pattern = HAPTICS[action];
	if (pattern === undefined || env.reducedMotion) {
		return false;
	}
	if (env.vibrate) {
		env.vibrate(pattern);
		return true;
	}
	if (env.iosTick) {
		env.iosTick();
		return true;
	}
	return false;
}

let iosSwitch: HTMLLabelElement | null = null;

/** a switch checkbox kept off screen and away from assistive tech: toggling
    it through its label is what makes safari tick. focus goes back to
    where it was, so the visitor's place never moves */
function iosTick(): void {
	if (!iosSwitch) {
		const label = document.createElement("label");
		label.setAttribute("aria-hidden", "true");
		label.style.cssText =
			"position:fixed;top:0;left:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);opacity:0;pointer-events:none";
		const input = document.createElement("input");
		input.type = "checkbox";
		input.setAttribute("switch", "");
		input.tabIndex = -1;
		label.append(input);
		document.body.append(label);
		iosSwitch = label;
	}
	const active = document.activeElement;
	iosSwitch.click();
	if (active instanceof HTMLElement) {
		active.focus({ preventScroll: true });
	}
}

function environment(): HapticEnv {
	const reducedMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)"
	).matches;
	if (typeof navigator.vibrate === "function") {
		return { reducedMotion, vibrate: (pattern) => navigator.vibrate(pattern) };
	}
	if ("switch" in HTMLInputElement.prototype) {
		return { iosTick, reducedMotion };
	}
	return { reducedMotion };
}

/** one action's tick on its own, as the site would give it (/dev/sounds) */
export function haptic(action: Action): boolean {
	try {
		return hapticWith(action, environment());
	} catch {
		return false;
	}
}

/** answer a real action: its sound if sound is on, its tick if the device has one */
export function feedback(action: Action): void {
	const sound = SOUNDS[action];
	if (sound) {
		playSound(sound);
	}
	try {
		hapticWith(action, environment());
	} catch {
		// a device that refuses (vibration blocked) just stays still
	}
}
