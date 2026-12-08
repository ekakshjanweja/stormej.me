/* the site's one navigation, shared by apps/web and the lab. hrefs are
   site paths: the lab resolves them against the main site's origin */

export interface NavItem {
	href: string;
	label: string;
}

export const SITE_BRAND: NavItem = { href: "/", label: "ekaksh janweja" };

export const SITE_NAV: NavItem[] = [
	{ href: "/work", label: "work" },
	{ href: "/projects", label: "projects" },
	{ href: "/blog", label: "blog" },
	{ href: "/trove", label: "trove" },
	{ href: "/about", label: "about" },
];

/** where a visitor's light or dark choice is saved, by both apps (one origin) */
export const THEME_KEY = "stormej.theme";

/**
 * Inline, before first paint: the saved choice, or the system's, as the
 * `dark` class on <html>. apps/web gets the same from next-themes; the lab
 * has no provider, so its layouts run this.
 */
export const THEME_GATE = `try{var d=document.documentElement,s=localStorage.getItem("${THEME_KEY}"),m=s==="dark"||(s!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);d.classList.toggle("dark",m);d.classList.toggle("light",!m);d.style.colorScheme=m?"dark":"light"}catch(e){}`;
