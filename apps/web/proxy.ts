import { type NextRequest, NextResponse } from "next/server";
import {
	CLASSIC_VALUE,
	LAYOUT_COOKIE,
	LAYOUT_PARAM,
	STRIP_HOME,
	STRIP_VALUE,
} from "@/lib/layout";

const YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/* where strip's app answers. live, vercel.json sends /strip on this origin
   to it; in dev it's the lab's own server, as next.config.mjs has it */
const LAB_ORIGIN =
	process.env.STORMEJ_LAB_ORIGIN?.replace(/\/$/, "") ??
	(process.env.NODE_ENV === "development" ? "http://localhost:3001" : null);

/** the home answers to the layout a visitor chose (lib/layout.ts), and the
    address stays /. ?layout=strip or ?layout=classic saves or clears the
    choice and comes back to /; with strip saved, / is strip's home,
    rewritten in place rather than redirected */
export function proxy(request: NextRequest) {
	const choice = request.nextUrl.searchParams.get(LAYOUT_PARAM);
	if (choice === STRIP_VALUE || choice === CLASSIC_VALUE) {
		const response = NextResponse.redirect(new URL("/", request.url));
		if (choice === STRIP_VALUE) {
			response.cookies.set(LAYOUT_COOKIE, STRIP_VALUE, {
				maxAge: YEAR_IN_SECONDS,
				path: "/",
				sameSite: "lax",
			});
		} else {
			response.cookies.delete(LAYOUT_COOKIE);
		}
		return response;
	}
	if (request.cookies.get(LAYOUT_COOKIE)?.value === STRIP_VALUE) {
		/* a client-side navigation home (a <Link>, the h key) fetches the
		   page's rsc payload. answered with strip's, the router would draw
		   another app's page inside this one; an empty answer makes it load /
		   in full instead, which lands on the rewrite below. next hides the
		   rsc headers from the proxy, so the browser's fetch mode tells the
		   two apart: only a full page load is "navigate" */
		const mode = request.headers.get("sec-fetch-mode");
		if (mode !== null && mode !== "navigate") {
			return new NextResponse(null, { status: 204 });
		}
		return NextResponse.rewrite(new URL(STRIP_HOME, LAB_ORIGIN ?? request.url));
	}
	return NextResponse.next();
}

export const config = { matcher: "/" };
