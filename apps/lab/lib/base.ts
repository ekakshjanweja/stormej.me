/* strip is served from stormej.me/strip, so next.config sets a
   basePath. next/link and the router add it on their own; anything else that
   takes a url (plain <a>, <img>, <video>, <track>, next/image, new Image())
   needs it added with withBase */

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** "/media/x.webp" → "/strip/media/x.webp". leaves external urls alone */
export const withBase = (path: string) =>
	path.startsWith("/") && !path.startsWith("//") ? `${BASE_PATH}${path}` : path;
