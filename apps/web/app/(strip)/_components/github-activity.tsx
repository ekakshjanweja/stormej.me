import type { YearTotal } from "@/lib/strip/github-activity";
import { LINKS } from "@/lib/strip/profile";
import { ExternalLink } from "./external-link";

const CELL = 10;

/** the year's days as stormej.me's about area draws them
    (apps/web/components/home/year-graph.tsx): one small square per day,
    weeks across, in the shared four steps of ink (site.css .yt-*).
    decoration, hidden from screen readers, who get the figure line. a
    fixed viewbox, so it never shifts the panel */
function YearTexture({ levels, year }: Pick<YearTotal, "levels" | "year">) {
	const offset = new Date(Date.UTC(year, 0, 1)).getUTCDay();
	return (
		<svg
			aria-hidden="true"
			className="year-texture s-github-year"
			focusable="false"
			viewBox={`0 0 ${53 * CELL} ${7 * CELL}`}
		>
			{levels.map((level, day) => {
				const index = day + offset;
				return (
					<rect
						className={`yt-${level}`}
						height={CELL - 2}
						// biome-ignore lint/suspicious/noArrayIndexKey: a day of the year is its place
						key={day}
						rx={1.5}
						width={CELL - 2}
						x={Math.floor(index / 7) * CELL}
						y={(index % 7) * CELL}
					/>
				);
			})}
		</svg>
	);
}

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
				<YearTexture levels={latest.levels} year={latest.year} />
			) : null}
		</div>
	);
}
