import { unstable_cache } from "next/cache";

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

/* the main site's source and counting (apps/web/lib/contributions.ts):
   finished days only, read fresh once per UTC day, so strip and
   stormej.me print one figure whenever each of them asked */
const CONTRIBUTIONS =
	"https://github-contributions-api.jogruber.de/v4/ekakshjanweja";
const TIMEOUT_MS = 8000;

export type YearTotal = Pick<ActivityYear, "total" | "year">;

const utcToday = (now = new Date()) => now.toISOString().slice(0, 10);

/** the year's count over days before today (UTC); on january 1 that's
    last year's whole count. null when github's numbers don't come back */
const readYearTotal = unstable_cache(
	async (today: string): Promise<YearTotal | null> => {
		const response = await fetch(CONTRIBUTIONS, {
			cache: "no-store",
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (!response.ok) {
			throw new Error("GitHub contribution history is unavailable");
		}
		const data: unknown = await response.json();
		if (!isResponse(data)) {
			throw new Error("GitHub returned an invalid contribution history");
		}
		const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - DAY_MS);
		const year = yesterday.getUTCFullYear();
		const total = data.contributions
			.filter((day) => day.date.startsWith(`${year}-`) && day.date < today)
			.reduce((sum, day) => sum + day.count, 0);
		return { total, year };
	},
	["github-year-total"],
	{ revalidate: 86_400 }
);

/* a failed read throws inside the cache, so it isn't kept for the day */
export const getYearTotal = async (): Promise<YearTotal | null> => {
	try {
		return await readYearTotal(utcToday());
	} catch {
		return null;
	}
};
