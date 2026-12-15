import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import {
	CLASSIC_VALUE,
	LAYOUT_COOKIE,
	LAYOUT_PARAM,
	STRIP_LAYOUT,
	STRIP_ROUTE,
	STRIP_VALUE,
} from "@/lib/layout";
import { workerFetch } from "@/lib/worker.server";

/* what the site answers before the app does: old addresses, the layout
   choice at /, and the paths that belong to the api worker or posthog */

const YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

const REDIRECTS: Record<string, { to: string; status: 307 | 308 }> = {
	// the experiments are gone; strip, the one that stayed, is a layout of the home
	"/experiments": { status: 307, to: "/" },
	// the project was renamed with its domain, aarthiqai.com
	"/projects/arthiq": { status: 308, to: "/projects/aarthiqai" },
	// strip's own route is never an address: opening it saves strip
	[STRIP_ROUTE]: { status: 307, to: STRIP_LAYOUT },
};

/** better-auth's cookie stays same-origin with the site, so the vault,
    uploads and sign-in go through here to the api worker */
const WORKER_PREFIXES = ["/files/", "/admin/", "/api/auth/"];

/* the site lives at www; the bare domain sends everything there, path kept */
const APEX = "stormej.me";
const CANONICAL_HOST = "www.stormej.me";

const POSTHOG_ASSETS = "https://us-assets.i.posthog.com";
const POSTHOG = "https://us.i.posthog.com";

function redirect(to: string, status: number, url: URL, cookie?: string) {
	const headers = new Headers({ Location: new URL(to, url).toString() });
	if (cookie) {
		headers.append("Set-Cookie", cookie);
	}
	return new Response(null, { headers, status });
}

/** ?layout=strip or ?layout=classic saves or clears the choice and comes
    back to /, where the index route serves the chosen layout in place */
function layoutChoice(url: URL): Response | null {
	if (url.pathname !== "/") {
		return null;
	}
	const choice = url.searchParams.get(LAYOUT_PARAM);
	if (choice === STRIP_VALUE) {
		return redirect(
			"/",
			307,
			url,
			`${LAYOUT_COOKIE}=${STRIP_VALUE}; Path=/; Max-Age=${YEAR_IN_SECONDS}; SameSite=Lax`
		);
	}
	if (choice === CLASSIC_VALUE) {
		return redirect("/", 307, url, `${LAYOUT_COOKIE}=; Path=/; Max-Age=0`);
	}
	return null;
}

function forward(request: Request, target: string) {
	const headers = new Headers(request.headers);
	headers.delete("host");
	return fetch(target, {
		body: request.body,
		headers,
		method: request.method,
		redirect: "manual",
	});
}

export default createServerEntry({
	fetch(request) {
		const url = new URL(request.url);
		const { pathname } = url;

		if (url.hostname === APEX) {
			url.hostname = CANONICAL_HOST;
			return Response.redirect(url.toString(), 308);
		}

		const known = REDIRECTS[pathname];
		if (known) {
			return redirect(known.to, known.status, url);
		}
		if (pathname.startsWith("/experiments/")) {
			return redirect(STRIP_LAYOUT, 307, url);
		}
		const choice = layoutChoice(url);
		if (choice) {
			return choice;
		}

		if (WORKER_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
			return workerFetch(`${pathname}${url.search}`, {
				body: request.body,
				headers: request.headers,
				method: request.method,
				redirect: "manual",
			});
		}
		if (pathname.startsWith("/ingest/static/")) {
			return forward(
				request,
				`${POSTHOG_ASSETS}${pathname.slice("/ingest".length)}${url.search}`
			);
		}
		if (pathname.startsWith("/ingest/")) {
			return forward(
				request,
				`${POSTHOG}${pathname.slice("/ingest".length)}${url.search}`
			);
		}

		return handler.fetch(request);
	},
});
