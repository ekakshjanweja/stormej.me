"use client";

import { type ChangeEvent, useCallback, useEffect, useState } from "react";
import { feedback } from "@/lib/feedback";
import { isTint, readTint, saveTint, TINTS, type Tint } from "@/lib/tint";

/** the paper's tint, at the foot of every page: neutral, warm or cool, as a
    quiet segmented radio group. it works with the light/dark switch, not
    in place of it */
export function TintSwitch() {
	const [tint, setTint] = useState<Tint | null>(null);

	useEffect(() => setTint(readTint()), []);

	const choose = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const next = event.currentTarget.value;
		if (!isTint(next)) {
			return;
		}
		saveTint(next);
		setTint(next);
		feedback("tab");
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
