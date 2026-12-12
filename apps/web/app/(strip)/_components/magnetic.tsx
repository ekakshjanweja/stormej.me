"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { gsap, reducedMotion } from "../_lib/gsap";

/* a button that fills with ink from below on hover. a mouse only, and
   never with less motion asked for */
export function Magnetic({ children }: { children: ReactNode }) {
	const rootRef = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const root = rootRef.current;
		const button = root?.firstElementChild as HTMLElement | null;
		const fill = button?.querySelector<HTMLElement>("[data-fill]");
		const fine = window.matchMedia("(pointer: fine)").matches;
		if (!(button && fill && fine) || reducedMotion()) {
			return;
		}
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
		button.addEventListener("pointerenter", onEnter);
		button.addEventListener("pointerleave", onLeave);
		return () => {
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

/** the inside of a magnetic button: the ink fill and its label */
export function MagneticFace({ children }: { children: ReactNode }) {
	return (
		<>
			<span aria-hidden="true" className="magnetic-fill" data-fill="" />
			<span className="magnetic-text">{children}</span>
		</>
	);
}
