/* light or dark, shared with stormej.me. next-themes on the main site
   writes "light", "dark" or "system" under this key, and the lab is the
   same origin in production, so a choice made on either side holds on
   both. the lab has no next-themes: the gate below sets the class before
   the first paint, and the theme button writes the key */

export const THEME_STORAGE_KEY = "stormej.theme";

/** inline in every root layout's <head>: a saved "light" or "dark" wins,
    anything else follows the system */
export const DARK_GATE = `try{var m=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}document.documentElement.classList.toggle("dark",m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches));`;
