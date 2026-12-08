import { SITE_NAV } from "@stormej/design/nav";
import { SITE } from "@/lib/profile";

/* the strip's pages. only the home lives in the strip now: what the about
   page said, the home's faces open as cards. the site's nav (packages/design) is
   stormej.me's own pages, and contact lives in the outro. strip paths are bare:
   next/link and the curtain's router.push add the base path themselves */
export const PAGES = SITE_NAV.map((item) => ({
	href: `${SITE}${item.href}`,
	label: item.label,
}));

/** "page" on the page itself, "true" anywhere under it */
export const currentFor = (pathname: string, href: string) => {
	if (pathname === href) {
		return "page" as const;
	}
	return href.startsWith("/strip/") && pathname.startsWith(`${href}/`)
		? ("true" as const)
		: undefined;
};
