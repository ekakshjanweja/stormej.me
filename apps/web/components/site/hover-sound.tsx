"use client";

import { useEffect } from "react";
import { playHoverSound, wakeSound } from "@/lib/sound";

const CONTROL = "a[href], button, summary, label, [role='button']";
/* the same cue again within this long is dropped, so running the pointer
   along the nav is a few grazes, not a rattle (strip uses the same) */
const MIN_INTERVAL_MS = 90;

/** a quiet sound when a mouse reaches a link or button, as strip has. one
    per thing entered, never again while inside it; touch has no hover, and
    its taps already tick (lib/feedback.ts). sound is the visitor's choice,
    so with it off this does nothing */
export function HoverSound() {
	useEffect(() => {
		let hovered: Element | null = null;
		let last = 0;
		const over = (event: PointerEvent) => {
			if (event.pointerType !== "mouse" || !(event.target instanceof Element)) {
				return;
			}
			const control = event.target.closest(CONTROL);
			if (control === hovered) {
				return;
			}
			hovered = control;
			const now = performance.now();
			if (!control || now - last < MIN_INTERVAL_MS) {
				return;
			}
			last = now;
			playHoverSound();
		};
		document.addEventListener("pointerover", over, { passive: true });
		document.addEventListener("pointerdown", wakeSound, true);
		document.addEventListener("keydown", wakeSound, true);
		return () => {
			document.removeEventListener("pointerover", over);
			document.removeEventListener("pointerdown", wakeSound, true);
			document.removeEventListener("keydown", wakeSound, true);
		};
	}, []);
	return null;
}
