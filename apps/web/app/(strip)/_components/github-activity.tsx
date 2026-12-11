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

/** the year's contributions as one figure line and its graph, the way
    stormej.me's about area heads its year. the page reads both on the
    server from the main site's source (getYearTotal), so the two never
    disagree */
export function GithubActivity({ latest }: { latest: YearTotal | null }) {
	return (
		<div className="s-github">
			<p className="year-head">
				{latest ? (
					<span>
						<b>{latest.total.toLocaleString("en-US")}</b> contributions on
						github in {latest.year}
					</span>
				) : (
					<span>github's activity isn't answering right now.</span>
				)}
				<ExternalLink className="ln a-about" href={LINKS.github}>
					github.com/ekakshjanweja
				</ExternalLink>
			</p>
			{latest && latest.levels.length > 0 ? (
				<YearTexture levels={latest.levels} year={latest.year} />
			) : null}
		</div>
	);
}
