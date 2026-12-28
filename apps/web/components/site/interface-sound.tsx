"use client";

import { useEffect } from "react";
import {
	hasSoundedSince,
	playAmbientSound,
	playSound,
	type Sound,
	wakeSound,
} from "@/lib/sound";

const CONTROL = "a[href], button, summary, label, [role='button']";
const NAV_TAB = ".navlinks a";
/* a day of the github graph; its class ends in how busy it was, 0 to 4 */
const DAY = ".year-graph rect[class^='yt-']";
/* a whole entry that is one link: a role, a project, a post, a piece, a film */
const ENTRY =
	".roll-row, .row, .feature-link, .project-entry, .post-line, .piece, .piece-line, .film";
const YEAR_STEP = ".year-pick button";
const DISABLED = ":disabled, [aria-disabled='true']";
/* what already answers for itself once it has done its work: the sheets and
   disclosures through their toggle event, the sound board by playing */
const SILENT = "[popovertarget], summary, label, [data-silent]";
/* pointed-at sounds closer together than this are dropped, so running the
   pointer along a list is a few grazes, not a rattle. days are small and
   close, and meant to be run across */
const MIN_INTERVAL_MS = 80;
const DAY_INTERVAL_MS = 45;

interface Cue {
	element: Element;
	sound: Sound;
	step?: number;
}

/* kept outside the component: following a link mounts the page's frame again
   before the click has finished, and neither the press nor where the pointer
   rests should be forgotten on the way */
let hovered: Element | null = null;
let lastHover = 0;
let pointer = { x: Number.NaN, y: Number.NaN };
let pressed: { at: number; sound: Sound } | null = null;

/** what pointing at `target` sounds like, and the thing it belongs to */
function hoverCue(target: Element): Cue | null {
	const day = target.closest(DAY);
	if (day) {
		const step = Number(day.getAttribute("class")?.slice("yt-".length));
		return { element: day, sound: "day", step };
	}
	const tab = target.closest(NAV_TAB);
	if (tab) {
		const step = Array.from(tab.parentElement?.children ?? []).indexOf(tab);
		return { element: tab, sound: "nav", step };
	}
	const entry = target.closest(ENTRY);
	if (entry) {
		return { element: entry, sound: "row" };
	}
	const control = target.closest(CONTROL);
	return control && !control.matches(DISABLED)
		? { element: control, sound: "hover" }
		: null;
}

function linkSound(link: HTMLAnchorElement): Sound | null {
	if (link.getAttribute("aria-current") === "page") {
		return null;
	}
	if (link.getAttribute("href")?.startsWith("#")) {
		return "tap";
	}
	return link.origin === window.location.origin ? "go" : "leave";
}

/** what pressing `control` sounds like, read before the press changes it */
function pressSound(control: Element): Sound | null {
	if (control.matches(DISABLED) || control.matches(SILENT)) {
		return null;
	}
	if (control.matches(".btn-solid")) {
		return "press";
	}
	if (control instanceof HTMLAnchorElement) {
		return linkSound(control);
	}
	if (control.matches(YEAR_STEP)) {
		return control.matches(":first-child") ? "older" : "newer";
	}
	const expanded = control.getAttribute("aria-expanded");
	if (expanded) {
		return expanded === "true" ? "close" : "open";
	}
	return "tap";
}

/** the standard layout's sounds for pressing and pointing, from one place, so
    a new link or button has its sound without asking. something with a sound
    of its own (the theme, a copy, snake) plays that instead. touch has no
    hover, so it hears only the presses. sound is the visitor's choice: with
    it off this does nothing */
export function InterfaceSound() {
	useEffect(() => {
		const over = (event: PointerEvent) => {
			if (event.pointerType !== "mouse" || !(event.target instanceof Element)) {
				return;
			}
			const cue = hoverCue(event.target);
			if ((cue?.element ?? null) === hovered) {
				return;
			}
			hovered = cue?.element ?? null;
			/* the page moved under a still pointer (a scroll, a sheet closing):
			   nobody pointed at anything */
			if (event.clientX === pointer.x && event.clientY === pointer.y) {
				return;
			}
			const now = performance.now();
			const gap = cue?.sound === "day" ? DAY_INTERVAL_MS : MIN_INTERVAL_MS;
			if (!cue || now - lastHover < gap) {
				return;
			}
			lastHover = now;
			playAmbientSound(cue.sound, cue.step);
		};

		const move = (event: PointerEvent) => {
			pointer = { x: event.clientX, y: event.clientY };
		};

		/* a press is read on the way down, while the page is as it was, and
		   played on the way out, once anything with its own sound has had it */
		const read = (event: MouseEvent) => {
			const control =
				event.target instanceof Element ? event.target.closest(CONTROL) : null;
			const sound = control ? pressSound(control) : null;
			pressed = sound ? { at: performance.now(), sound } : null;
		};
		const answer = () => {
			if (pressed && !hasSoundedSince(pressed.at)) {
				playSound(pressed.sound);
			}
			pressed = null;
		};

		/* sheets and disclosures, however they were opened: a button, a key, or
		   a click outside. the event doesn't bubble, so it's caught going down.
		   one that starts open fires on load, before a gesture, and stays quiet */
		const toggled = (event: Event) => {
			const { target } = event;
			if (
				"newState" in event &&
				target instanceof Element &&
				target.matches("details, [popover]")
			) {
				playAmbientSound(event.newState === "open" ? "open" : "close");
			}
		};

		document.addEventListener("pointerover", over, { passive: true });
		document.addEventListener("pointermove", move, { passive: true });
		document.addEventListener("pointerdown", move, { passive: true });
		document.addEventListener("pointerdown", wakeSound, true);
		document.addEventListener("keydown", wakeSound, true);
		document.addEventListener("click", read, true);
		window.addEventListener("click", answer);
		document.addEventListener("toggle", toggled, true);
		return () => {
			document.removeEventListener("pointerover", over);
			document.removeEventListener("pointermove", move);
			document.removeEventListener("pointerdown", move);
			document.removeEventListener("pointerdown", wakeSound, true);
			document.removeEventListener("keydown", wakeSound, true);
			document.removeEventListener("click", read, true);
			window.removeEventListener("click", answer);
			document.removeEventListener("toggle", toggled, true);
		};
	}, []);
	return null;
}
