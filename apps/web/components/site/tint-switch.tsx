"use client";

import { type ChangeEvent, useCallback, useEffect, useState } from "react";
import { feedback } from "@/lib/feedback";
import { isTint, readTint, saveTint, TINTS, type Tint } from "@/lib/tint";

/** the paper's tint, at the foot of every page: neutral, warm or cool, as a
    quiet dropdown. it works with the light/dark switch, not
    in place of it */
export function TintSwitch() {
	const [tint, setTint] = useState<Tint | null>(null);

	useEffect(() => setTint(readTint()), []);

	const choose = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
		const next = event.currentTarget.value;
		if (!isTint(next)) {
			return;
		}
		saveTint(next);
		setTint(next);
		feedback("tab");
	}, []);

	return (
		<label className="tint-switch">
			<span className="sr-only">paper</span>
			<select className="tint-select" onChange={choose} value={tint ?? "warm"}>
				{TINTS.map((option) => (
					<option key={option} value={option}>
						{option}
					</option>
				))}
			</select>
		</label>
	);
}
