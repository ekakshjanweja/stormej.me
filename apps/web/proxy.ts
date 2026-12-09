import { type NextRequest, NextResponse } from "next/server";
import {
	CLASSIC_PARAM,
	CLASSIC_VALUE,
	LAYOUT_COOKIE,
	STRIP_HOME,
} from "@/lib/layout";

/** the home answers to the layout a visitor chose (lib/layout.ts): strip
    sends them to /strip, ?layout=classic forgets strip and stays here */
export function proxy(request: NextRequest) {
	if (request.nextUrl.searchParams.get(CLASSIC_PARAM) === CLASSIC_VALUE) {
		const response = NextResponse.redirect(new URL("/", request.url));
		response.cookies.delete(LAYOUT_COOKIE);
		return response;
	}
	if (request.cookies.get(LAYOUT_COOKIE)?.value === "strip") {
		/* a client-side navigation home (a <Link>, the h key) fetches the
		   page's rsc payload. redirected, the router would follow into strip's
		   payload and draw another app's page inside this one; an empty answer
		   makes it load / in full instead, which lands on the redirect below.
		   next hides the rsc headers from the proxy, so the browser's fetch
		   mode tells the two apart: only a full page load is "navigate" */
		const mode = request.headers.get("sec-fetch-mode");
		if (mode !== null && mode !== "navigate") {
			return new NextResponse(null, { status: 204 });
		}
		return NextResponse.redirect(new URL(STRIP_HOME, request.url));
	}
	return NextResponse.next();
}

export const config = { matcher: "/" };
