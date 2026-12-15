/* the year on github as its days: one square per day, weeks across, in
   four steps of ink (site.css .yt-*; strip runs them darker). the months
   name the columns they start in, a day says its count when pointed at,
   and a key under it reads less to more. a phone folds the year in two,
   january over july, so each day is twice the size. no script: it's
   drawn on the server. decoration to a screen reader, who has the figure
   line above it */

const CELL = 10;
const WEEKS = 53;
const HALF = Math.ceil(WEEKS / 2);
/** room over each row of weeks for the months' names */
const LABEL = 13;
const FOLD_GAP = 10;
/** in the graph's own units, so the names scale with the squares */
const MONTH_SIZE = 8;
/** a month that starts this close to the last named one goes unnamed */
const MIN_WEEKS_APART = 3;
const DAY_MS = 86_400_000;
const LEVELS = [0, 1, 2, 3, 4] as const;
const MONTHS = [
	"jan",
	"feb",
	"mar",
	"apr",
	"may",
	"jun",
	"jul",
	"aug",
	"sep",
	"oct",
	"nov",
	"dec",
] as const;

export interface YearDay {
	count?: number;
	/** yyyy-mm-dd */
	date: string;
	level: number;
}

interface Placed {
	count?: number;
	date: string;
	level: number;
	week: number;
	weekday: number;
}

/** what a square says when pointed at: "12 contributions, mar 3" */
function dayTitle(day: Placed): string | undefined {
	if (day.count === undefined) {
		return;
	}
	const [, month, date] = day.date.split("-").map(Number);
	const when = `${MONTHS[(month ?? 1) - 1]} ${date}`;
	const what =
		day.count === 1 ? "1 contribution" : `${day.count} contributions`;
	return `${what}, ${when}`;
}

/** each month's name over the first week column that's wholly its own */
function monthWeeks(year: number, offset: number) {
	const start = Date.UTC(year, 0, 1);
	return MONTHS.map((name, month) => {
		const index = (Date.UTC(year, month, 1) - start) / DAY_MS + offset;
		return { name, week: Math.ceil(index / 7) };
	});
}

function Graph({
	days,
	folded,
	year,
}: {
	days: Placed[];
	folded: boolean;
	year: number;
}) {
	const offset = new Date(Date.UTC(year, 0, 1)).getUTCDay();
	const row = LABEL + 7 * CELL + FOLD_GAP;
	const columns = folded ? HALF : WEEKS;
	const height = folded ? 2 * row - FOLD_GAP : LABEL + 7 * CELL;
	const place = (week: number) =>
		folded && week >= HALF
			? { top: row, x: (week - HALF) * CELL }
			: { top: 0, x: week * CELL };
	let lastWeek = Number.NEGATIVE_INFINITY;
	let lastTop = -1;
	const labels = monthWeeks(year, offset).filter(({ week }) => {
		const { top, x } = place(week);
		const crowded = top === lastTop && week - lastWeek < MIN_WEEKS_APART;
		const offEdge = x > (columns - 2) * CELL;
		if (crowded || offEdge) {
			return false;
		}
		lastWeek = week;
		lastTop = top;
		return true;
	});
	return (
		<svg
			aria-hidden="true"
			className={folded ? "year-graph year-folded" : "year-graph year-long"}
			focusable="false"
			viewBox={`0 0 ${columns * CELL} ${height}`}
		>
			{labels.map(({ name, week }) => {
				const { top, x } = place(week);
				return (
					<text
						className="year-month"
						fontSize={MONTH_SIZE}
						key={name}
						x={x}
						y={top + LABEL - 4}
					>
						{name}
					</text>
				);
			})}
			{days.map((day) => {
				const { top, x } = place(day.week);
				const title = folded ? undefined : dayTitle(day);
				return (
					<rect
						className={`yt-${day.level}`}
						height={CELL - 2}
						key={day.date}
						rx={1.5}
						width={CELL - 2}
						x={x}
						y={top + LABEL + day.weekday * CELL}
					>
						{title ? <title>{title}</title> : null}
					</rect>
				);
			})}
		</svg>
	);
}

export function YearDays({
	className,
	days,
	year,
}: {
	className?: string;
	days: YearDay[];
	year: number;
}) {
	const start = Date.UTC(year, 0, 1);
	const offset = new Date(start).getUTCDay();
	const placed = days
		.filter((day) => day.date.startsWith(`${year}-`))
		.map((day) => {
			const index =
				Math.round((Date.parse(`${day.date}T00:00:00Z`) - start) / DAY_MS) +
				offset;
			return {
				...day,
				level: Math.min(4, Math.max(0, day.level)),
				week: Math.floor(index / 7),
				weekday: index % 7,
			};
		});
	return (
		<div
			aria-hidden="true"
			className={className ? `year-days ${className}` : "year-days"}
		>
			<Graph days={placed} folded={false} year={year} />
			<Graph days={placed} folded year={year} />
			<p className="year-key">
				less
				<svg
					aria-hidden="true"
					focusable="false"
					viewBox={`0 0 ${LEVELS.length * CELL} ${CELL}`}
				>
					{LEVELS.map((level) => (
						<rect
							className={`yt-${level}`}
							height={CELL - 2}
							key={level}
							rx={1.5}
							width={CELL - 2}
							x={level * CELL}
							y={1}
						/>
					))}
				</svg>
				more
			</p>
		</div>
	);
}

/** strip keeps a year as each day's intensity from january 1: this gives
    those days their dates back */
export function daysFrom(
	year: number,
	levels: number[],
	counts?: number[]
): YearDay[] {
	const start = Date.UTC(year, 0, 1);
	return levels.map((level, index) => ({
		count: counts?.[index],
		date: new Date(start + index * DAY_MS).toISOString().slice(0, 10),
		level,
	}));
}
