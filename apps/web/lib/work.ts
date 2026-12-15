import workMeta from "@/content/work/meta.json";
import { workSource } from "@/lib/source";
import type {
	ScreenshotMockupKind,
	WorkImageAsset,
	WorkLogoAsset,
} from "@/lib/types/types";

interface WorkMetaJson {
	/** Optional: exact slugs shown on the home work strip (order preserved). Falls back to first `homeCount` of {@link listWork} when omitted. */
	home?: string[];
	/** How many work rows on home when `home` is omitted (first N after `pages` sort). */
	homeCount?: number;
	pages?: string[];
	title?: string;
}

const workMetaTyped = workMeta as WorkMetaJson;

/** Slug order from `content/work/meta.json` → `pages` (Fumadocs meta). */
const workOrderIndex = new Map(
	(workMetaTyped.pages ?? []).map((slug, i) => [slug, i])
);

function workHomeCount(): number {
	const n = workMetaTyped.homeCount;
	return typeof n === "number" && n > 0 ? n : 4;
}

function sortKeyForWorkSlug(slug: string) {
	return workOrderIndex.get(slug) ?? Number.POSITIVE_INFINITY;
}

export interface WorkChapterNav {
	id: string;
	label: string;
	landscape?: boolean;
	media?: WorkImageAsset[];
}

export interface WorkFrontmatter {
	accent?: string;
	appStore?: string;
	challenge?: string;
	chapters?: WorkChapterNav[];
	description?: string;
	endDate?: Date;
	images?: WorkImageAsset[];
	logo?: WorkLogoAsset;
	overview?: string;
	playStore?: string;
	published?: boolean;
	role: string;
	screenshotMockup?: ScreenshotMockupKind;
	startDate: Date;
	subtitle?: string;
	tech: string[];
	title: string;
	website?: string;
}

export interface WorkListItem {
	accent?: string;
	description?: string;
	endDate?: Date;
	images?: WorkImageAsset[];
	logo?: WorkLogoAsset;
	role: string;
	screenshotMockup?: ScreenshotMockupKind;
	slug: string;
	startDate: Date;
	subtitle?: string;
	title: string;
	url: string;
}

export function listWork(): WorkListItem[] {
	const pages = workSource.getPages().filter((p) => {
		const fm = p.data as Partial<WorkFrontmatter>;
		return fm.published !== false;
	});

	return pages
		.map((page) => {
			const fm = page.data as WorkFrontmatter;
			const slug = page.slugs[0] ?? "";
			return {
				accent: fm.accent,
				description: fm.description,
				endDate: fm.endDate ? new Date(fm.endDate) : undefined,
				images: fm.images,
				logo: fm.logo,
				role: fm.role,
				screenshotMockup: fm.screenshotMockup,
				slug,
				startDate: new Date(fm.startDate),
				subtitle: fm.subtitle,
				title: fm.title,
				url: page.url,
			};
		})
		.sort((a, b) => {
			const oa = sortKeyForWorkSlug(a.slug);
			const ob = sortKeyForWorkSlug(b.slug);
			if (oa !== ob) {
				return oa - ob;
			}
			return b.startDate.getTime() - a.startDate.getTime();
		});
}

/** Home work strip: `meta.home` slugs in order when set; else first `homeCount` entries of {@link listWork}. */
export function listWorkForHome(): WorkListItem[] {
	const all = listWork();
	const bySlug = new Map(all.map((w) => [w.slug, w]));
	const homeSlugs = (workMetaTyped.home ?? []).filter(Boolean);
	if (homeSlugs.length > 0) {
		return homeSlugs
			.map((slug) => bySlug.get(slug))
			.filter((w): w is WorkListItem => w !== undefined);
	}
	return all.slice(0, workHomeCount());
}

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

export function getWork(slug: string) {
	const page = workSource.getPage([slug]);
	if (!page) {
		return null;
	}
	return page;
}

export type WorkExperienceInterval = Pick<
	WorkListItem,
	"startDate" | "endDate"
>;

/** Sum of merged employment intervals in milliseconds (overlapping roles count once). */
export function totalWorkExperienceMergedMs(
	items: WorkExperienceInterval[],
	now: Date = new Date()
): number {
	if (items.length === 0) {
		return 0;
	}
	const intervals = items
		.map((item) => ({
			end: (item.endDate ?? now).getTime(),
			start: item.startDate.getTime(),
		}))
		.filter((i) => i.end >= i.start)
		.sort((a, b) => a.start - b.start);

	const merged: { start: number; end: number }[] = [];
	for (const iv of intervals) {
		const last = merged.at(-1);
		if (!last) {
			merged.push({ end: iv.end, start: iv.start });
			continue;
		}
		if (iv.start <= last.end) {
			last.end = Math.max(last.end, iv.end);
		} else {
			merged.push({ end: iv.end, start: iv.start });
		}
	}
	return merged.reduce((sum, m) => sum + (m.end - m.start), 0);
}

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;
const MS_PER_MONTH = (365.25 / 12) * 24 * 60 * 60 * 1000;

/** Short caption e.g. "~6 yrs" or "~8 mo". Uses {@link listWork} when `items` omitted. */
export function formatTotalExperienceShort(
	items?: WorkExperienceInterval[],
	now: Date = new Date()
): string {
	const list = items ?? listWork();
	const ms = totalWorkExperienceMergedMs(list, now);
	if (ms <= 0) {
		return "";
	}
	const years = ms / MS_PER_YEAR;
	if (years < 1) {
		const months = Math.max(1, Math.round(ms / MS_PER_MONTH));
		return `~${months} mo`;
	}
	return `~${Math.round(years)} yrs`;
}

export function formatTotalExperienceAriaLabel(
	items?: WorkExperienceInterval[],
	now: Date = new Date()
): string {
	const list = items ?? listWork();
	const ms = totalWorkExperienceMergedMs(list, now);
	if (ms <= 0) {
		return "";
	}
	const years = ms / MS_PER_YEAR;
	if (years < 1) {
		const months = Math.max(1, Math.round(ms / MS_PER_MONTH));
		return `About ${months} months of professional experience across listed roles.`;
	}
	const y = Math.round(years);
	return `About ${y} years of professional experience across listed roles (overlapping periods counted once).`;
}
