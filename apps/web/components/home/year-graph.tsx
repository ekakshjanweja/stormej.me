import {
	type ContributionActivity,
	getGithubContributions,
	selectYearContributions,
} from "@/lib/contributions";

const CELL = 10;
const GAP = 3;
const DAYS = 7;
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
];
const LABEL_H = 16;

interface Cell {
	col: number;
	day: ContributionActivity;
	row: number;
}

function layout(days: ContributionActivity[]) {
	const cells: Cell[] = [];
	const monthCols = new Map<number, number>();
	const [first] = days;
	if (!first) {
		return { cells, cols: 0, monthCols };
	}
	const offset = new Date(`${first.date}T00:00:00Z`).getUTCDay();
	days.forEach((day, index) => {
		const position = index + offset;
		const col = Math.floor(position / DAYS);
		const row = position % DAYS;
		cells.push({ col, day, row });
		const date = new Date(`${day.date}T00:00:00Z`);
		if (date.getUTCDate() === 1) {
			monthCols.set(date.getUTCMonth(), col);
		}
	});
	const cols = Math.ceil((days.length + offset) / DAYS);
	return { cells, cols, monthCols };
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

/** the year on github, one square a day, inked in the about ink. a failed
    fetch says so instead of drawing an empty year */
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
	const year = data.defaultYear;
	const total = data.totalsByYear[year] ?? 0;
	const days = selectYearContributions(data.contributions, year);
	const { cells, cols, monthCols } = layout(days);
	const width = cols * (CELL + GAP);
	const height = LABEL_H + DAYS * (CELL + GAP);

	return (
		<figure className="year">
			<figcaption className="year-head">
				<span>
					<b>{total.toLocaleString("en-US")}</b> contributions on github in{" "}
					{year}
				</span>
				<a
					className="ln"
					href="https://github.com/ekakshjanweja"
					rel="noopener noreferrer"
					target="_blank"
				>
					github.com/ekakshjanweja
				</a>
			</figcaption>
			<div className="year-scroll">
				<svg
					aria-label={`${total} contributions in ${year}, one square per day`}
					className="year-graph"
					role="img"
					viewBox={`0 0 ${width} ${height}`}
				>
					{[...monthCols.entries()].map(([month, col]) => (
						<text key={month} x={col * (CELL + GAP)} y={10}>
							{MONTHS[month]}
						</text>
					))}
					{cells.map(({ col, day, row }) => (
						<rect
							data-l={day.level}
							height={CELL}
							key={day.date}
							width={CELL}
							x={col * (CELL + GAP)}
							y={LABEL_H + row * (CELL + GAP)}
						>
							<title>{`${day.count} on ${day.date}`}</title>
						</rect>
					))}
				</svg>
			</div>
		</figure>
	);
}
