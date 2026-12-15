/* light or dark, the key next-themes (lib/providers/theme-provider) keeps:
   "light", "dark" or "system". strip's theme button writes it directly, and
   the gate below sets the class again once strip mounts */

export const THEME_STORAGE_KEY = "stormej.theme";
/** the paper's tint, shared with stormej.me (apps/web/lib/tint.ts) */
export const TINT_STORAGE_KEY = "stormej.tint";
export const TINTS = ["neutral", "warm", "cool"] as const;
export type Tint = (typeof TINTS)[number];

/** inline in every root layout's <head>: a saved "light" or "dark" wins,
    anything else follows the system; a saved tint goes on <html> as
    data-tint, anything else leaves warm */
export const DARK_GATE = `try{var m=localStorage.getItem("${THEME_STORAGE_KEY}"),t=localStorage.getItem("${TINT_STORAGE_KEY}")}catch(e){}document.documentElement.classList.toggle("dark",m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches));if(t==="neutral"||t==="warm"||t==="cool")document.documentElement.setAttribute("data-tint",t);`;
