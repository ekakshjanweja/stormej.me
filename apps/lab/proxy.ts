import { NextResponse } from "next/server";
import { LAYOUT_COOKIE } from "@/lib/layout";

const YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** opening strip makes it this visitor's home: the main site's proxy reads
    the cookie and serves this page at / (apps/web/lib/layout.ts) */
export function proxy() {
	const response = NextResponse.next();
	response.cookies.set(LAYOUT_COOKIE, "strip", {
		maxAge: YEAR_IN_SECONDS,
		path: "/",
		sameSite: "lax",
	});
	return response;
}

export const config = { matcher: "/" };
