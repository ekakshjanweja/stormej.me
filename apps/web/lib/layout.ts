/* which home a visitor gets: the site's own, or strip (apps/lab, served at
   /strip). opening /strip saves strip in this cookie (apps/lab/proxy.ts
   writes it under the same name), and from then on the home sends them
   there (proxy.ts). strip's header links to /?layout=classic, which clears
   the cookie and lands on this home again */

export const LAYOUT_COOKIE = "stormej.layout";
export const STRIP_HOME = "/strip";
export const CLASSIC_PARAM = "layout";
export const CLASSIC_VALUE = "classic";
