import { cached } from "./cache";
import { DEFAULT_COLORS, type SiteColors, storedColors } from "./site-colors";
import { workerFetch } from "./worker.server";

export const COLORS_CACHE_KEY = "site-colors";

const COLORS_CACHE_SECONDS = 600;
const COLORS_FETCH_TIMEOUT_MS = 2000;

async function loadSiteColors(): Promise<SiteColors> {
	try {
		const response = await workerFetch("/colors", {
			signal: AbortSignal.timeout(COLORS_FETCH_TIMEOUT_MS),
		});
		if (!response.ok) {
			return DEFAULT_COLORS;
		}
		const body = (await response.json()) as { colors?: unknown };
		return storedColors(body.colors);
	} catch {
		return DEFAULT_COLORS;
	}
}

/**
 * The palette published from the vault, cached at the edge so a publish
 * can drop it. Any failure falls back to the built-in palette, so a
 * worker outage never takes the site down with it, and so does a palette
 * saved before the current scheme (see storedColors).
 */
export function getSiteColors(): Promise<SiteColors> {
	return cached(COLORS_CACHE_KEY, COLORS_CACHE_SECONDS, loadSiteColors);
}
