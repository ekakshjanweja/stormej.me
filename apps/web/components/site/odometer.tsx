import type { CSSProperties } from "react";

const DIGIT = /\d/;
/* two laps, so every digit travels, a zero included */
const LAPS = [..."01234567890123456789"];

/** a figure whose digits roll into place once as it arrives, each a column
    of digits run up to its own. draw-on (components/site/draw-on.tsx) adds
    .in; with less motion, or before scripts, the figure simply sits there.
    screen readers get the figure once, not the columns */
export function Odometer({ value }: { value: string }) {
	const chars = [...value];
	return (
		<span className="odo">
			<span className="sr-only">{value}</span>
			<span aria-hidden="true">
				{chars.map((char, index) =>
					DIGIT.test(char) ? (
						<span
							className="odo-col"
							// biome-ignore lint/suspicious/noArrayIndexKey: a fixed string's characters; the position is the identity
							key={index}
							style={{ "--d": char, "--i": index } as CSSProperties}
						>
							<span className="odo-char">{char}</span>
							<span className="odo-strip">
								{LAPS.map((lap, step) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: the same twenty digits every time
									<span key={step}>{lap}</span>
								))}
							</span>
						</span>
					) : (
						// biome-ignore lint/suspicious/noArrayIndexKey: a fixed string's characters; the position is the identity
						<span key={index}>{char}</span>
					)
				)}
			</span>
		</span>
	);
}
