/* pure formatting for work rows, safe to import from components: lib/work.ts
   reads the content collections, which only the server should bundle */

/** "fpv labs - infrastructure for physical intelligence" is "fpv labs" in a list */
export const shortWorkName = (title: string) => title.split(" - ")[0] ?? title;

/** "2025 to 2026", or "2026, now" while it lasts */
export function workYears(start: Date, end?: Date) {
	const from = start.getFullYear();
	if (!end) {
		return `${from}, now`;
	}
	const to = end.getFullYear();
	return from === to ? `${from}` : `${from} to ${to}`;
}
