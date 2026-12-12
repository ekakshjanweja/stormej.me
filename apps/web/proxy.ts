import { type NextRequest, NextResponse } from "next/server";
import {
	CLASSIC_VALUE,
	LAYOUT_COOKIE,
	LAYOUT_PARAM,
	STRIP_LAYOUT,
	STRIP_ROUTE,
	STRIP_VALUE,
} from "@/lib/layout";

const YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** the home answers to the layout a visitor chose (lib/layout.ts), and the
    address stays /. ?layout=strip or ?layout=classic saves or clears the
    choice and comes back to /; with strip saved, / is strip, rewritten in
    place rather than redirected. strip's own route is never an address:
    opening it saves strip and comes back to / */
export function proxy(request: NextRequest) {
	const { pathname, searchParams } = request.nextUrl;
	if (pathname === STRIP_ROUTE) {
		return NextResponse.redirect(new URL(STRIP_LAYOUT, request.url));
	}
	const choice = searchParams.get(LAYOUT_PARAM);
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
		/* the two layouts never share a document, or one's css would dress
		   the other. a client-side navigation home (a <Link>, the h key)
		   fetches the page's rsc payload; an empty answer makes the router
		   load / in full instead, which lands on the rewrite below. next
		   hides the rsc headers from the proxy, so the browser's fetch mode
		   tells the two apart: only a full page load is "navigate" */
		const mode = request.headers.get("sec-fetch-mode");
		if (mode !== null && mode !== "navigate") {
			return new NextResponse(null, { status: 204 });
		}
		return NextResponse.rewrite(new URL(STRIP_ROUTE, request.url));
	}
	return NextResponse.next();
}

export const config = { matcher: ["/", "/strip"] };
