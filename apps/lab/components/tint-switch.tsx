"use client";

import { type ChangeEvent, useCallback, useEffect, useState } from "react";
import { playSfx } from "@/lib/sfx";
import { TINT_STORAGE_KEY, TINTS, type Tint } from "@/lib/theme";

const isTint = (value: unknown): value is Tint => TINTS.includes(value as Tint);

/** a short tick where the device has one, never with less motion asked
    for (the main site's lib/feedback.ts does the same) */
const tick = () => {
	if (
		typeof navigator.vibrate === "function" &&
		!matchMedia("(prefers-reduced-motion: reduce)").matches
	) {
		navigator.vibrate(8);
	}
};

/** the main site's tint switch (apps/web/components/site/tint-switch.tsx):
    neutral, warm or cool paper, saved beside the light/dark choice */
export function TintSwitch() {
	const [tint, setTint] = useState<Tint | null>(null);

	useEffect(() => {
		const set = document.documentElement.getAttribute("data-tint");
		setTint(isTint(set) ? set : "warm");
	}, []);

	const choose = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const next = event.currentTarget.value;
		if (!isTint(next)) {
			return;
		}
		document.documentElement.setAttribute("data-tint", next);
		try {
			localStorage.setItem(TINT_STORAGE_KEY, next);
		} catch {
			// the tint still changes for this visit without storage
		}
		setTint(next);
		playSfx("swatch");
		tick();
	}, []);

	return (
		<fieldset className="tint-switch">
			<legend className="tint-label">paper</legend>
			<div className="tint-options">
				{TINTS.map((option) => (
					<label className="tint-option" key={option}>
						<input
							checked={tint === option}
							name="tint"
							onChange={choose}
							type="radio"
							value={option}
						/>
						<span className="tint-word">{option}</span>
					</label>
				))}
			</div>
		</fieldset>
	);
}
