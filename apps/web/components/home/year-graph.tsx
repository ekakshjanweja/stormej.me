import { createServerFn } from "@tanstack/react-start";
import { type MouseEvent, useCallback, useState } from "react";
import { Odometer } from "@/components/site/odometer";
import { YearDays } from "@/components/site/year-days";
import { GithubLight } from "@/components/ui/svgs/github-light";
import {
	type ContributionActivity,
	type ContributionStreaks,
	closedYearTotal,
	computeContributionStreaks,
	getGithubContributions,
	utcToday,
} from "@/lib/contributions";

export interface YearGraphData {
	contributions: ContributionActivity[];
	streaks: ContributionStreaks;
	/** each year's count; the open year counts finished days only */
	totals: Record<number, number>;
	/** the year it opens on */
	year: number;
	/** newest first */
	years: number[];
}

/** every year's figure and days for <YearGraph>, read in a route's loader;
    null when github's numbers don't come back */
export const loadYearGraph = createServerFn({ method: "GET" }).handler(
	async (): Promise<YearGraphData | null> => {
		try {
			const data = await getGithubContributions();
			const today = utcToday();
			const { total, year } = closedYearTotal(data.contributions, today);
			const totals = { ...data.totalsByYear, [year]: total };
			const years = data.years.filter((each) => each <= year);
			return {
				contributions: data.contributions,
				streaks: computeContributionStreaks(data.contributions, today),
				totals,
				year,
				years,
			};
		} catch {
			return null;
		}
	}
);

/** what the year shows when github's numbers don't come back */
export function YearUnavailable({ className }: { className?: string }) {
	return (
		<div className={className ? `year ${className}` : "year"}>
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

const days = (count: number) => (count === 1 ? "day" : "days");

/** the year on github: one figure in the house style (the count in the
    serif, the year it counts stepping back and forth), the streak and
    the profile beside it, then the year's days as a quiet ink texture
    (statement 16) */
export function YearGraph({
	className,
	data,
}: {
	className?: string;
	data: YearGraphData | null;
}) {
	if (!data) {
		return <YearUnavailable className={className} />;
	}
	return <YearFigure className={className} data={data} />;
}

function YearFigure({
	className,
	data,
}: {
	className?: string;
	data: YearGraphData;
}) {
	const { streaks, totals, years } = data;
	const [year, setYear] = useState(data.year);
	const index = years.indexOf(year);
	const older = years[index + 1];
	const newer = years[index - 1];
	const pick = useCallback(
		(event: MouseEvent<HTMLButtonElement>) =>
			setYear(Number(event.currentTarget.value)),
		[]
	);
	return (
		<div className={className ? `year ${className}` : "year"}>
			<p className="year-figure">
				<b>
					<Odometer value={(totals[year] ?? 0).toLocaleString("en-US")} />
				</b>
				<span>contributions in</span>
				<span className="year-pick">
					<button
						aria-label={older ? `show ${older}` : undefined}
						disabled={older === undefined}
						onClick={pick}
						type="button"
						value={older}
					>
						‹
					</button>
					<span aria-live="polite">{year}</span>
					<button
						aria-label={newer ? `show ${newer}` : undefined}
						disabled={newer === undefined}
						onClick={pick}
						type="button"
						value={newer}
					>
						›
					</button>
				</span>
			</p>
			<div className="year-side">
				<button
					aria-label={`current streak ${streaks.current} ${days(streaks.current)}, best ${streaks.longest} ${days(streaks.longest)}`}
					className="year-streak"
					type="button"
				>
					<span>🔥 {streaks.current}</span>
					<span>🏆 {streaks.longest}</span>
					<span aria-hidden="true" className="year-tip">
						current {streaks.current} {days(streaks.current)} · best{" "}
						{streaks.longest} {days(streaks.longest)}
					</span>
				</button>
				<a
					aria-label="github.com/ekakshjanweja"
					className="year-gh"
					href="https://github.com/ekakshjanweja"
					rel="noopener noreferrer"
					target="_blank"
				>
					<GithubLight aria-hidden="true" />
				</a>
			</div>
			<YearDays days={data.contributions} year={year} />
		</div>
	);
}
