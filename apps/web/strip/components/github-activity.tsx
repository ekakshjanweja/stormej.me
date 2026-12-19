import { daysFrom, YearDays } from "@/components/site/year-days";
import type { YearTotal } from "@/lib/strip/github-activity";
import { LINKS } from "@/lib/strip/profile";
import { ExternalLink } from "./external-link";

/** the year's contributions as one figure and its graph, in the classic
    home's markup (components/home/year-graph.tsx). the page reads both on the
    server from the main site's source (getYearTotal), so the two never
    disagree */
export function GithubActivity({ latest }: { latest: YearTotal | null }) {
	return (
		<div className="s-github year">
			{latest ? (
				<p className="year-figure">
					<b>{latest.total.toLocaleString("en-US")}</b>
					<span>contributions on github in {latest.year}</span>
				</p>
			) : (
				<p className="year-head">
					<span>github's activity isn't answering right now.</span>
				</p>
			)}
			<ExternalLink className="ln a-about" href={LINKS.github}>
				github.com/ekakshjanweja
			</ExternalLink>
			{latest && latest.levels.length > 0 ? (
				<YearDays
					days={daysFrom(latest.year, latest.levels, latest.counts)}
					year={latest.year}
				/>
			) : null}
		</div>
	);
}
