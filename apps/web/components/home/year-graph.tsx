import { Odometer } from "@/components/site/odometer";
import {
	type ContributionActivity,
	closedYearTotal,
	getGithubContributions,
	utcToday,
} from "@/lib/contributions";

const CELL = 10;
const DAY_MS = 86_400_000;

/** the year's days as a quiet texture, not a feature (ekaksh: "the github
    activity monitor ... very subtle"): one small square per day, weeks
    across, in four steps of ink mixed into the paper (no green, no tab
    colour), so it follows the tint and the dark mode. decoration: hidden
    from screen readers, who get the figure line above it. a fixed
    viewbox, so it never shifts the layout */
function YearTexture({
	days,
	year,
}: {
	days: ContributionActivity[];
	year: number;
}) {
	const start = Date.UTC(year, 0, 1);
	const offset = new Date(start).getUTCDay();
	const cells = days
		.filter((day) => day.date.startsWith(`${year}-`))
		.map((day) => {
			const index =
				Math.round((Date.parse(`${day.date}T00:00:00Z`) - start) / DAY_MS) +
				offset;
			return {
				date: day.date,
				level: Math.min(4, Math.max(0, day.level)),
				x: Math.floor(index / 7),
				y: index % 7,
			};
		});
	const weeks = Math.max(53, ...cells.map((cell) => cell.x + 1));
	return (
		<svg
			aria-hidden="true"
			className="year-texture"
			focusable="false"
			viewBox={`0 0 ${weeks * CELL} ${7 * CELL}`}
		>
			{cells.map((cell) => (
				<rect
					className={`yt-${cell.level}`}
					height={CELL - 2}
					key={cell.date}
					rx={1.5}
					width={CELL - 2}
					x={cell.x * CELL}
					y={cell.y * CELL}
				/>
			))}
		</svg>
	);
}

/** what the year shows when github's numbers don't come back */
export function YearUnavailable() {
	return (
		<div className="year">
			<p className="year-head">
				<span>github's activity isn't answering right now.</span>
				<a
					className="ln"
					href="https://github.com/ekakshjanweja"
					rel="noopener noreferrer"
					target="_blank"
				>
					see it on github
				</a>
			</p>
		</div>
	);
}

/** the year on github: one figure in the house style (the count in the
    serif, what it counts in the text face, the profile link), with the
    year's days under it as a quiet ink texture (statement 16) */
export async function YearGraph() {
	let data: Awaited<ReturnType<typeof getGithubContributions>> | null = null;
	try {
		data = await getGithubContributions();
	} catch {
		data = null;
	}
	if (!data) {
		return <YearUnavailable />;
	}
	const { total, year } = closedYearTotal(data.contributions, utcToday());
	return (
		<div className="year">
			<p className="year-figure">
				<b>
					<Odometer value={total.toLocaleString("en-US")} />
				</b>
				<span>contributions on github in {year}</span>
			</p>
			<a
				className="ln"
				href="https://github.com/ekakshjanweja"
				rel="noopener noreferrer"
				target="_blank"
			>
				github.com/ekakshjanweja
			</a>
			<YearTexture days={data.contributions} year={year} />
		</div>
	);
}
