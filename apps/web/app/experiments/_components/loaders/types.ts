export interface LoaderProps {
	/** called once the loader has fully let go of the page */
	onDone: () => void;
}

/** every loader is a full-screen cover above the masthead, the thumb index
 *  and the page (they sit at 300 and 350 in packages/design/site.css) */
export const COVER = "fixed inset-0 z-[500] overflow-hidden";

/** the seven area inks, in the order the site reads them */
export const INKS = [
	"--ink-work",
	"--ink-projects",
	"--ink-blog",
	"--ink-publication",
	"--ink-trove",
	"--ink-watch",
	"--ink-about",
] as const;

/** a css var() for each ink, for styles the browser resolves itself */
export const INK_VARS = INKS.map((ink) => `var(${ink})`);
