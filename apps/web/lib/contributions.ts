import { cached } from "@/lib/cache";

export interface ContributionActivity {
	count: number;
	date: string;
	level: number;
}

interface ContributionsResponse {
	contributions: ContributionActivity[];
	total: Record<string, number>;
}

const GITHUB_USERNAME = process.env.GITHUB_USERNAME ?? "ekakshjanweja";

const CONTRIBUTIONS_ENDPOINT = "https://github-contributions-api.jogruber.de";

export interface GithubContributionsData {
	contributions: ContributionActivity[];
	defaultYear: number;
	totalsByYear: Record<number, number>;
	years: number[];
}

/* the day the counts are read for, in UTC. it keys the cache, so every
   app that reads github on the same day reads it fresh that day */
export const utcToday = (now = new Date()) => now.toISOString().slice(0, 10);

const fetchGithubContributions = (day: string) =>
	cached(
		`github-contributions:${GITHUB_USERNAME}:${day}`,
		60 * 60 * 24,
		async (): Promise<GithubContributionsData> => {
			const endpoint = new URL(
				`/v4/${GITHUB_USERNAME}`,
				CONTRIBUTIONS_ENDPOINT
			);

			const response = await fetch(endpoint);

			if (!response.ok) {
				throw new Error("Failed to fetch GitHub contributions");
			}

			const data = (await response.json()) as ContributionsResponse;
			const years = Object.keys(data.total)
				.map(Number)
				.sort((a, b) => b - a);
			const currentYear = new Date().getFullYear();
			const defaultYear = years.includes(currentYear)
				? currentYear
				: (years[0] ?? currentYear);

			const totalsByYear = Object.fromEntries(
				Object.entries(data.total).map(([year, total]) => [Number(year), total])
			) as Record<number, number>;

			return {
				contributions: data.contributions,
				defaultYear,
				totalsByYear,
				years,
			};
		}
	);

export const getGithubContributions = () =>
	fetchGithubContributions(utcToday());

/** the year's count over finished days only (before today, UTC), so it
    can't move during the day: the lab's strip counts the same way
    (apps/lab/lib/github-activity.ts) and the two read one figure. on
    january 1 that's last year's whole count */
export const closedYearTotal = (
	contributions: ContributionActivity[],
	today: string
) => {
	const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000);
	const year = yesterday.getUTCFullYear();
	const total = contributions
		.filter((day) => day.date.startsWith(`${year}-`) && day.date < today)
		.reduce((sum, day) => sum + day.count, 0);
	return { total, year };
};

export const selectYearContributions = (
	contributions: ContributionActivity[],
	year: number
) => contributions.filter((activity) => activity.date.startsWith(String(year)));

export interface ContributionStreaks {
	current: number;
	longest: number;
}

const DAY_MS = 86_400_000;
const shiftDay = (day: string, by: number) =>
	new Date(Date.parse(`${day}T00:00:00Z`) + by * DAY_MS)
		.toISOString()
		.slice(0, 10);

/** the longest run of days with a contribution, over every year github
    gives back, and the run going now. github dates days in ist, a day
    ahead of utc in the early hours, so the run going now may end
    tomorrow (utc), today or yesterday: a day with nothing yet doesn't
    break it until it's over */
export const computeContributionStreaks = (
	contributions: ContributionActivity[],
	today: string
): ContributionStreaks => {
	const active = new Set(
		contributions.filter((day) => day.count > 0).map((day) => day.date)
	);

	let longest = 0;
	for (const day of active) {
		if (active.has(shiftDay(day, -1))) {
			continue;
		}
		let run = 1;
		while (active.has(shiftDay(day, run))) {
			run += 1;
		}
		longest = Math.max(longest, run);
	}

	const end = [1, 0, -1]
		.map((by) => shiftDay(today, by))
		.find((day) => active.has(day));
	let current = 0;
	if (end) {
		while (active.has(shiftDay(end, -current))) {
			current += 1;
		}
	}

	return { current, longest };
};
