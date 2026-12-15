import { SITE_TAGLINE } from "@/lib/schema";

export const SITE_URL = "https://www.stormej.me";
const TITLE_SUFFIX = " - ekaksh janweja";

export interface PageHead {
	/** a title used as is */
	absoluteTitle?: string;
	description?: string;
	/** a share card under /og, e.g. "/og/blog/foo.png" */
	image?: string;
	imageAlt?: string;
	noindex?: boolean;
	/** path, for the canonical link and og:url */
	path?: string;
	publishedTime?: string;
	/** the page's own name; the root adds " - ekaksh janweja" */
	title?: string;
	type?: "website" | "article";
}

type Meta = Record<string, string>;

/** a route's <head>: title, description, canonical, open graph and the
    twitter card, the same tags next's metadata api wrote */
export function pageHead(page: PageHead): {
	meta: Meta[];
	links: { rel: string; href: string }[];
} {
	const title =
		page.absoluteTitle ?? (page.title ? `${page.title}${TITLE_SUFFIX}` : null);
	const socialTitle = page.title ?? page.absoluteTitle;
	const meta: Meta[] = [];
	if (title) {
		meta.push({ title });
	}
	if (page.description) {
		meta.push({ content: page.description, name: "description" });
		meta.push({ content: page.description, property: "og:description" });
		meta.push({ content: page.description, name: "twitter:description" });
	}
	if (socialTitle) {
		meta.push({ content: socialTitle, property: "og:title" });
		meta.push({ content: socialTitle, name: "twitter:title" });
	}
	if (page.path) {
		meta.push({ content: `${SITE_URL}${page.path}`, property: "og:url" });
	}
	if (page.type) {
		meta.push({ content: page.type, property: "og:type" });
	}
	if (page.publishedTime) {
		meta.push({
			content: page.publishedTime,
			property: "article:published_time",
		});
	}
	if (page.image) {
		const image = `${SITE_URL}${page.image}`;
		meta.push(
			{ content: image, property: "og:image" },
			{ content: "1200", property: "og:image:width" },
			{ content: "630", property: "og:image:height" },
			{
				content: page.imageAlt ?? socialTitle ?? SITE_TAGLINE,
				property: "og:image:alt",
			},
			{ content: image, name: "twitter:image" }
		);
	}
	if (page.noindex) {
		meta.push({ content: "noindex, nofollow", name: "robots" });
	}
	const links = page.path
		? [{ href: `${SITE_URL}${page.path}`, rel: "canonical" }]
		: [];
	return { links, meta };
}
