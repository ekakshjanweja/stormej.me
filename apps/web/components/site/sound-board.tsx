"use client";

import { type MouseEvent, useCallback, useState } from "react";
import { type Action, HAPTICS, haptic } from "@/lib/feedback";
import {
	playSound,
	SOUNDS,
	type Sound,
	THEME_SWITCH,
	type ThemeSwitch,
} from "@/lib/sound";

/** between the notes of a sound that has several */
const STEP_MS = 140;

const CANDIDATES: { id: ThemeSwitch; what: string }[] = [
	{ id: "lamp", what: "a lamp's switch: a dry click, then a low thump" },
	{ id: "page", what: "a page laid down: a soft hush with a low body" },
	{ id: "click", what: "two soft clicks, stepping down or up" },
];

const TICKS: { action: Action; where: string }[] = [
	{ action: "dark", where: "the theme switch, going dark" },
	{ action: "light", where: "the theme switch, going light" },
	{ action: "tab", where: "the paper tint changing" },
	{ action: "switch", where: "the sound switch" },
	{ action: "press", where: "a primary button" },
	{ action: "copy", where: "a copy in trove (done)" },
];

const pattern = (action: Action) => {
	const value = HAPTICS[action];
	return Array.isArray(value) ? `${value.join(", ")} ms` : `${value} ms`;
};

/** every sound and tick the site makes, to hear and feel side by side.
    sounds play here whether or not the site's sound is on */
export function SoundBoard() {
	const [ticked, setTicked] = useState<string | null>(null);
	/* each button names what it plays in data-*, so one handler serves all */
	const play = useCallback((event: MouseEvent<HTMLButtonElement>) => {
		const { candidate, sound, steps } = event.currentTarget.dataset;
		for (let step = 0; step < Number(steps ?? 1); step += 1) {
			window.setTimeout(
				() =>
					playSound(sound as Sound, {
						audition: true,
						candidate: candidate as ThemeSwitch | undefined,
						step,
					}),
				step * STEP_MS
			);
		}
	}, []);
	const tick = useCallback((event: MouseEvent<HTMLButtonElement>) => {
		const action = event.currentTarget.dataset.action as Action;
		setTicked(haptic(action) ? action : "none");
	}, []);

	return (
		<div className="board">
			<section aria-labelledby="board-sounds">
				<h2 className="board-h" id="board-sounds">
					sounds
				</h2>
				<ul className="board-list">
					{SOUNDS.map((item) => (
						<li key={item.sound}>
							<button
								className="btn btn-line btn-sm"
								data-silent=""
								data-sound={item.sound}
								data-steps={item.steps}
								onClick={play}
								type="button"
							>
								play
							</button>
							<span className="board-name">{item.name}</span>
							<span className="board-where">{item.where}</span>
						</li>
					))}
				</ul>
			</section>

			<section aria-labelledby="board-theme">
				<h2 className="board-h" id="board-theme">
					theme switch, the candidates
				</h2>
				<ul className="board-list">
					{CANDIDATES.map((candidate) => (
						<li key={candidate.id}>
							<span className="board-pair">
								<button
									className="btn btn-line btn-sm"
									data-candidate={candidate.id}
									data-silent=""
									data-sound="dark"
									onClick={play}
									type="button"
								>
									dark
								</button>
								<button
									className="btn btn-line btn-sm"
									data-candidate={candidate.id}
									data-silent=""
									data-sound="light"
									onClick={play}
									type="button"
								>
									light
								</button>
							</span>
							<span className="board-name">
								{candidate.id}
								{candidate.id === THEME_SWITCH ? " (the site's)" : ""}
							</span>
							<span className="board-where">{candidate.what}</span>
						</li>
					))}
				</ul>
			</section>

			<section aria-labelledby="board-ticks">
				<h2 className="board-h" id="board-ticks">
					haptics
				</h2>
				<ul className="board-list">
					{TICKS.map((item) => (
						<li key={item.action}>
							<button
								className="btn btn-line btn-sm"
								data-action={item.action}
								onClick={tick}
								type="button"
							>
								tick
							</button>
							<span className="board-name">{pattern(item.action)}</span>
							<span className="board-where">{item.where}</span>
						</li>
					))}
				</ul>
				<p aria-live="polite" className="board-note">
					{ticked === "none"
						? "no haptics here: this browser has no vibration api or switch (or less motion is asked for)."
						: ""}
				</p>
			</section>
		</div>
	);
}
