import type { YearTotal } from "@/lib/strip/github-activity";
import { LINKS } from "@/lib/strip/profile";
import { ExternalLink } from "./external-link";

const CELL = 10;
const WEEKS = 53;
/** a phone folds the year in two, january to june over july to december,
    so each day is twice the size it would be in one long row */
const HALF = Math.ceil(WEEKS / 2);
const FOLD_GAP = 10;
/** room over each folded half for its first month's name */
const LABEL = 13;
const HALF_HEIGHT = LABEL + 7 * CELL + FOLD_GAP;
/** in the graph's own units, so the name scales with the squares */
const MONTH_SIZE = 8;

/** the year's days as stormej.me's about area draws them
    (apps/web/components/home/year-graph.tsx): one small square per day,
    weeks across, in the shared four steps of ink (site.css .yt-*).
    decoration, hidden from screen readers, who get the figure line. a
    fixed viewbox, so it never shifts the panel */
function YearTexture({
	folded = false,
	levels,
	year,
}: Pick<YearTotal, "levels" | "year"> & { folded?: boolean }) {
	const offset = new Date(Date.UTC(year, 0, 1)).getUTCDay();
	const width = (folded ? HALF : WEEKS) * CELL;
	const height = folded ? 2 * HALF_HEIGHT - FOLD_GAP : 7 * CELL;
	return (
		<svg
			aria-hidden="true"
			className={
				folded
					? "year-texture s-github-year s-github-folded"
					: "year-texture s-github-year s-github-long"
			}
			focusable="false"
			viewBox={`0 0 ${width} ${height}`}
		>
			{folded ? (
				<>
					<text
						className="s-github-month"
						fontSize={MONTH_SIZE}
						x={0}
						y={LABEL - 4}
					>
						jan
					</text>
					<text
						className="s-github-month"
						fontSize={MONTH_SIZE}
						x={0}
						y={HALF_HEIGHT + LABEL - 4}
					>
						jul
					</text>
				</>
			) : null}
			{levels.map((level, day) => {
				const index = day + offset;
				const week = Math.floor(index / 7);
				const second = folded && week >= HALF;
				return (
					<rect
						className={`yt-${level}`}
						height={CELL - 2}
						// biome-ignore lint/suspicious/noArrayIndexKey: a day of the year is its place
						key={day}
						rx={1.5}
						width={CELL - 2}
						x={(second ? week - HALF : week) * CELL}
						y={
							(folded ? LABEL : 0) +
							(second ? HALF_HEIGHT : 0) +
							(index % 7) * CELL
						}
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
				<>
					<YearTexture levels={latest.levels} year={latest.year} />
					<YearTexture folded levels={latest.levels} year={latest.year} />
				</>
			) : null}
		</div>
	);
}
