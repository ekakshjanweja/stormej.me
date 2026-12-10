/* which home a visitor gets at /: the site's own, or strip (apps/lab, its
   own app under /strip). the choice lives in this cookie, and / always
   stays /: the header's layout button opens /?layout=strip, strip's opens
   /?layout=classic, and either one saves or clears the cookie and comes
   back to / (proxy.ts), which then serves the chosen home in place.
   opening /strip directly saves strip too (apps/lab/proxy.ts writes the
   same cookie) */

export const LAYOUT_COOKIE = "stormej.layout";
export const STRIP_HOME = "/strip";
export const LAYOUT_PARAM = "layout";
export const CLASSIC_VALUE = "classic";
export const STRIP_VALUE = "strip";
export const STRIP_LAYOUT = `/?${LAYOUT_PARAM}=${STRIP_VALUE}`;
