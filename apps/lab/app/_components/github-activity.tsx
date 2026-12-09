import type { YearTotal } from "@/lib/github-activity";
import { LINKS } from "@/lib/profile";
import { ExternalLink } from "./external-link";

/** the year's contributions as one figure line, the way stormej.me's about
    area heads its year graph. the page reads the count on the server from
    the main site's source (getYearTotal), so the two never disagree */
export function GithubActivity({ latest }: { latest: YearTotal | null }) {
	return (
		<p className="year-head s-github">
			{latest ? (
				<span>
					<b>{latest.total.toLocaleString("en-US")}</b> contributions on github
					in {latest.year}
				</span>
			) : (
				<span>github's activity isn't answering right now.</span>
			)}
			<ExternalLink className="ln a-about" href={LINKS.github}>
				github.com/ekakshjanweja
			</ExternalLink>
		</p>
	);
}
