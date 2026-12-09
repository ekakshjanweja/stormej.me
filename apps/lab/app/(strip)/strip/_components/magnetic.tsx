"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { gsap, reducedMotion } from "../_lib/gsap";

const REACH = 0.7;
const PULL = 0.3;
const TEXT_PULL = 0.15;

/* a button that leans toward the pointer when it's close, its label
   leaning a little further, and fills with ink from below on hover. a
   mouse only, and never with less motion asked for */
export function Magnetic({ children }: { children: ReactNode }) {
	const rootRef = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const root = rootRef.current;
		const button = root?.firstElementChild as HTMLElement | null;
		const text = button?.querySelector<HTMLElement>("[data-text]");
		const fill = button?.querySelector<HTMLElement>("[data-fill]");
		const fine = window.matchMedia("(pointer: fine)").matches;
		if (!(root && button && text && fill && fine) || reducedMotion()) {
			return;
		}
		const buttonX = gsap.quickTo(button, "x", {
			duration: 0.8,
			ease: "power3.out",
		});
		const buttonY = gsap.quickTo(button, "y", {
			duration: 0.8,
			ease: "power3.out",
		});
		const textX = gsap.quickTo(text, "x", {
			duration: 0.8,
			ease: "power3.out",
		});
		const textY = gsap.quickTo(text, "y", {
			duration: 0.8,
			ease: "power3.out",
		});

		const onMove = (event: PointerEvent) => {
			const box = root.getBoundingClientRect();
			const dx = event.clientX - (box.left + box.width / 2);
			const dy = event.clientY - (box.top + box.height / 2);
			const near = Math.hypot(dx, dy) < box.width * REACH;
			buttonX(near ? dx * PULL : 0);
			buttonY(near ? dy * PULL : 0);
			textX(near ? dx * TEXT_PULL : 0);
			textY(near ? dy * TEXT_PULL : 0);
		};
		const onEnter = () => {
			gsap.fromTo(
				fill,
				{ y: 0, yPercent: 75 },
				{ duration: 0.5, ease: "power3.out", overwrite: true, yPercent: 0 }
			);
		};
		const onLeave = () => {
			gsap.to(fill, {
				duration: 0.5,
				ease: "power3.out",
				overwrite: true,
				y: 0,
				yPercent: -75,
			});
		};
		window.addEventListener("pointermove", onMove, { passive: true });
		button.addEventListener("pointerenter", onEnter);
		button.addEventListener("pointerleave", onLeave);
		return () => {
			window.removeEventListener("pointermove", onMove);
			button.removeEventListener("pointerenter", onEnter);
			button.removeEventListener("pointerleave", onLeave);
		};
	}, []);

	return (
		<span className="magnetic" ref={rootRef}>
			{children}
		</span>
	);
}

/** the inside of a magnetic button: the ink fill and the label the magnet
    moves */
export function MagneticFace({ children }: { children: ReactNode }) {
	return (
		<>
			<span aria-hidden="true" className="magnetic-fill" data-fill="" />
			<span className="magnetic-text" data-text="">
				{children}
			</span>
		</>
	);
}
