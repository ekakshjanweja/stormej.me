/* which layout of the home a visitor gets at /: the classic one, or strip
   (app/(strip), sideways). the choice lives in this cookie, and the address
   always stays /: the header's layout button opens /?layout=strip, strip's
   opens /?layout=classic, and either one saves or clears the cookie and comes
   back to / (proxy.ts), which then serves the chosen layout in place */

export const LAYOUT_COOKIE = "stormej.layout";
/** strip's route inside this app. proxy.ts rewrites / to it and sends a
    direct visit back to / */
export const STRIP_ROUTE = "/strip";
export const LAYOUT_PARAM = "layout";
export const CLASSIC_VALUE = "classic";
export const STRIP_VALUE = "strip";
export const STRIP_LAYOUT = `/?${LAYOUT_PARAM}=${STRIP_VALUE}`;
export const CLASSIC_LAYOUT = `/?${LAYOUT_PARAM}=${CLASSIC_VALUE}`;
