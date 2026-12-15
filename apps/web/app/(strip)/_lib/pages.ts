import { SITE } from "@/lib/strip/profile";

/* where the strip sends you on stormej.me: work, projects and the blog
   are the site's own. each carries the ink of its part of stormej.me */
export const PAGES = [
	{ area: "work", href: `${SITE}/work`, label: "work" },
	{ area: "projects", href: `${SITE}/projects`, label: "projects" },
	{ area: "blog", href: `${SITE}/blog`, label: "blog" },
] as const;
