/* the paper's tint (statement 15): warm, the default, neutral or cool,
   chosen in the colophon and saved per visitor beside the light/dark
   choice. the lab reads and writes the same key (apps/lab/lib/theme.ts),
   and the two are one origin in production, so a choice holds on both.

   with nothing saved there is no data-tint, and the page shows warm, or
   a palette published from the vault; a saved tint wins over the vault
   (its selectors in tokens.css carry one more attribute) */

export const TINT_KEY = "stormej.tint";
export const TINTS = ["neutral", "warm", "cool"] as const;
export type Tint = (typeof TINTS)[number];
export const DEFAULT_TINT: Tint = "warm";

export const isTint = (value: unknown): value is Tint =>
	TINTS.includes(value as Tint);

/** inline at the top of <body>, so the saved tint is on <html> before the
    first paint; anything else leaves warm */
export const TINT_GATE = `try{var t=localStorage.getItem("${TINT_KEY}");if(t==="neutral"||t==="warm"||t==="cool")document.documentElement.setAttribute("data-tint",t)}catch(e){}`;

export function readTint(): Tint {
	const set = document.documentElement.getAttribute("data-tint");
	return isTint(set) ? set : DEFAULT_TINT;
}

export function saveTint(tint: Tint): void {
	document.documentElement.setAttribute("data-tint", tint);
	try {
		localStorage.setItem(TINT_KEY, tint);
	} catch {
		// the tint still changes for this visit without storage
	}
}
