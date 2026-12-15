import { createServerFn } from "@tanstack/react-start";
import { Odometer } from "@/components/site/odometer";
import { YearDays } from "@/components/site/year-days";
import {
	type ContributionActivity,
	closedYearTotal,
	getGithubContributions,
	utcToday,
} from "@/lib/contributions";

export interface YearGraphData {
	contributions: ContributionActivity[];
	total: number;
	year: number;
}

/** the year's figure and days for <YearGraph>, read in a route's loader;
    null when github's numbers don't come back */
export const loadYearGraph = createServerFn({ method: "GET" }).handler(
	async (): Promise<YearGraphData | null> => {
		try {
			const data = await getGithubContributions();
			const { total, year } = closedYearTotal(data.contributions, utcToday());
			return { contributions: data.contributions, total, year };
		} catch {
			return null;
		}
	}
);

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
export function YearGraph({ data }: { data: YearGraphData | null }) {
	if (!data) {
		return <YearUnavailable />;
	}
	const { total, year } = data;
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
			<YearDays days={data.contributions} year={year} />
		</div>
	);
}
