import type { CSSProperties } from "react";

/* a post's idea as one drawing, for the top of the blog. the rates are the
   post's own, so a post with nothing to draw has none and its title takes
   the width */

interface Stream {
	name: string;
	/** how often it ticks, as the post says it */
	rate: string;
	/** ticks in the window drawn */
	ticks: number;
}

interface LeadFigureData {
	alt: string;
	caption: string;
	streams: Stream[];
}

/* a fifth of a second of each sensor */
const FIGURES: Record<string, LeadFigureData> = {
	"mobile-ar-recorder-end-to-end": {
		alt: "a fifth of a second of three sensors: six camera frames, about thirty imu readings and three depth maps, none of them landing together",
		caption: "a fifth of a second",
		streams: [
			{ name: "camera", rate: "~30 fps", ticks: 6 },
			{ name: "imu", rate: "100 to 200 hz", ticks: 30 },
			{ name: "depth", rate: "~15 hz", ticks: 3 },
		],
	},
};

export const hasLeadFigure = (slug: string) => slug in FIGURES;

export function LeadFigure({ slug }: { slug: string }) {
	const figure = FIGURES[slug];
	if (!figure) {
		return null;
	}
	return (
		<span aria-label={figure.alt} className="lead-figure" role="img">
			{figure.streams.map((stream) => (
				<span className="stream" key={stream.name}>
					<span className="stream-name">{stream.name}</span>
					<span className="label">{stream.rate}</span>
					<span
						className="stream-ticks"
						style={{ "--ticks": stream.ticks } as CSSProperties}
					/>
				</span>
			))}
			<span className="label lead-figure-cap">{figure.caption}</span>
		</span>
	);
}
