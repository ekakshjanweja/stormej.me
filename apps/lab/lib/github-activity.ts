export interface ActivityYear {
	/** January 1 onward, with each day's count and GitHub intensity. */
	days: [count: number, level: number][];
	total: number;
	year: number;
}

export interface ActivityDay {
	count: number;
	date: string;
	level: number;
}

interface ContributionsResponse {
	contributions: ActivityDay[];
	total: Record<string, number>;
}

const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const YEAR = /^\d{4}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null;

const isDay = (value: unknown): value is ActivityDay =>
	isRecord(value) &&
	typeof value.date === "string" &&
	ISO_DATE.test(value.date) &&
	Number.isFinite(Date.parse(`${value.date}T00:00:00Z`)) &&
	typeof value.count === "number" &&
	Number.isInteger(value.count) &&
	value.count >= 0 &&
	typeof value.level === "number" &&
	Number.isInteger(value.level) &&
	value.level >= 0 &&
	value.level <= 4;

const isResponse = (value: unknown): value is ContributionsResponse =>
	isRecord(value) &&
	isRecord(value.total) &&
	Object.entries(value.total).every(
		([year, total]) =>
			YEAR.test(year) &&
			typeof total === "number" &&
			Number.isInteger(total) &&
			total >= 0
	) &&
	Array.isArray(value.contributions) &&
	value.contributions.every(isDay);

/** Keep dates out of the response payload: the client reconstructs them
    from the year, including leap days, without relying on its time zone. */
export const parseActivity = (value: unknown): ActivityYear[] => {
	if (!isResponse(value) || value.contributions.length === 0) {
		throw new Error("GitHub returned an invalid contribution history");
	}
	const byDate = new Map(value.contributions.map((day) => [day.date, day]));
	return Object.entries(value.total)
		.sort(([left], [right]) => Number(left) - Number(right))
		.map(([key, total]) => {
			const year = Number(key);
			const start = Date.UTC(year, 0, 1);
			const length = (Date.UTC(year + 1, 0, 1) - start) / DAY_MS;
			const days = Array.from({ length }, (_, index): [number, number] => {
				const date = new Date(start + index * DAY_MS)
					.toISOString()
					.slice(0, 10);
				const day = byDate.get(date);
				if (!day) {
					throw new Error(`GitHub contribution history is missing ${date}`);
				}
				return [day.count, day.level];
			});
			return { days, total, year };
		});
};

/* the main site's source and window (apps/web/lib/contributions.ts), so
   strip and stormej.me print the same count */
const CONTRIBUTIONS =
	"https://github-contributions-api.jogruber.de/v4/ekakshjanweja";
const REVALIDATE_SECONDS = 86_400;
const TIMEOUT_MS = 8000;

export type YearTotal = Pick<ActivityYear, "total" | "year">;

/** this year's contributions, as the main site picks them: the current
    year's total, or the latest year's when this one has none yet. null
    when github's numbers don't come back */
export const getYearTotal = async (): Promise<YearTotal | null> => {
	try {
		const response = await fetch(CONTRIBUTIONS, {
			next: { revalidate: REVALIDATE_SECONDS },
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (!response.ok) {
			return null;
		}
		const data: unknown = await response.json();
		if (!(isRecord(data) && isRecord(data.total))) {
			return null;
		}
		const totals = new Map(
			Object.entries(data.total).flatMap(([key, count]) =>
				YEAR.test(key) && typeof count === "number"
					? [[Number(key), count] as const]
					: []
			)
		);
		const now = new Date().getFullYear();
		const year = totals.has(now) ? now : Math.max(...totals.keys());
		const total = totals.get(year);
		return total === undefined ? null : { total, year };
	} catch {
		return null;
	}
};
