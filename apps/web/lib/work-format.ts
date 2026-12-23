/* pure formatting for work rows, safe to import from components: lib/work.ts
   reads the content collections, which only the server should bundle */

/** "fpv labs - infrastructure for physical intelligence" is "fpv labs" in a list */
export const shortWorkName = (title: string) => title.split(" - ")[0] ?? title;

/** "2025 to 2026", or "2026, now" while it lasts. the dates are plain days
    kept as utc midnights, so the year is read in utc: read in the
    visitor's own zone, a role that began on january 1 slips back a year
    west of london, and the page no longer matches the server's */
export function workYears(start: Date, end?: Date) {
	const from = start.getUTCFullYear();
	if (!end) {
		return `${from}, now`;
	}
	const to = end.getUTCFullYear();
	return from === to ? `${from}` : `${from} to ${to}`;
}

const month = (date: Date) =>
	date
		.toLocaleString("en-US", {
			month: "short",
			timeZone: "UTC",
			year: "numeric",
		})
		.toLowerCase();

/** "oct 2024 to jun 2026", or "since sep 2026" while it lasts */
export const workMonths = (start: Date, end?: Date) =>
	end ? `${month(start)} to ${month(end)}` : `since ${month(start)}`;
