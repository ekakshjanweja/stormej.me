import { Odometer } from "@/components/site/odometer";
import { YearDays } from "@/components/site/year-days";
import {
	closedYearTotal,
	getGithubContributions,
	utcToday,
} from "@/lib/contributions";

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
			<YearDays days={data.contributions} year={year} />
		</div>
	);
}
