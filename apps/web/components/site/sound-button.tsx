"use client";

import { useCallback, useEffect, useState } from "react";
import { feedback } from "@/lib/feedback";
import {
	playSound,
	readSoundOn,
	SOUND_EVENT,
	SOUND_KEY,
	saveSoundOn,
} from "@/lib/sound";

/** the site's one sound switch, off until a visitor turns it on. it reads
    and writes the same setting as strip's sfx switch, and follows it when
    either changes in another tab */
export function SoundButton() {
	const [on, setOn] = useState(false);

	useEffect(() => {
		const sync = () => setOn(readSoundOn());
		const onStorage = (event: StorageEvent) => {
			if (event.key === SOUND_KEY || event.key === null) {
				sync();
			}
		};
		sync();
		window.addEventListener(SOUND_EVENT, sync);
		window.addEventListener("storage", onStorage);
		return () => {
			window.removeEventListener(SOUND_EVENT, sync);
			window.removeEventListener("storage", onStorage);
		};
	}, []);

	const toggle = useCallback(() => {
		const next = !on;
		/* it says what it did either way: two notes down on the way out, two
		   up on the way in, and a tick on a device with haptics */
		if (!next) {
			playSound("off");
		}
		saveSoundOn(next);
		setOn(next);
		feedback("switch");
	}, [on]);

	return (
		<button
			aria-label="sound"
			aria-pressed={on}
			className="sound-btn"
			onClick={toggle}
			title={on ? "sound on" : "sound off"}
			type="button"
		>
			<svg
				aria-hidden="true"
				fill="none"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="1.6"
				viewBox="0 0 24 24"
			>
				<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
				{on ? (
					<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
				) : (
					<path d="M16 9.5l5 5M21 9.5l-5 5" />
				)}
			</svg>
		</button>
	);
}
