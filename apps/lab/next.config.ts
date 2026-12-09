import type { NextConfig } from "next";

/* strip is served from stormej.me/strip (see the root vercel.json), so
   every route and asset lives under this prefix, in dev too */
const BASE_PATH = "/strip";

import { LINKS, PROJECTS, SITE, WORK } from "./lib/profile";

/* the main site's dev server, for the dev-only rewrite below. in
   production vercel.json joins the two apps on one origin; in dev this
   sends every path outside /strip to the web app
   (STORMEJ_WEB_ORIGIN, default http://localhost:3010), so the lab's dev
   server browses the whole site too */
const dev = process.env.NODE_ENV === "development";
const WEB_ORIGIN = (
	process.env.STORMEJ_WEB_ORIGIN ?? "http://localhost:3010"
).replace(/\/$/, "");

/* strip keeps only its home; work, writing and contact are the main
   site's own pages, so every way of asking for them goes there. the about
   page's words now open from the home's faces, so it goes home too. a
   redirect to the main site leaves the basePath out (the main site's
   paths are same-origin, not under /strip), so its source carries
   the basePath by hand */
const toSite = (source: string, destination: string) => ({
	basePath: false as const,
	destination,
	source: `${BASE_PATH}${source}`,
});
const aliases = [
	{ destination: "/", source: "/home" },
	{ destination: "/", source: "/about" },
	{ destination: "/", source: "/about/:path*" },
	...["blog", "blogs", "writing", "write", "notes"].map((alias) =>
		toSite(`/${alias}`, `${SITE}/blog`)
	),
	...["work", "projects", "build"].map((alias) =>
		toSite(`/${alias}`, `${SITE}/work`)
	),
	{ destination: LINKS.cal, source: "/contact" },
	/* the strip's old case studies: each to its page on the main site */
	...[...WORK, ...PROJECTS].map((item) =>
		toSite(`/work/${item.slug}`, item.href)
	),
	toSite("/work/:path*", `${SITE}/work`),
];

const nextConfig: NextConfig = {
	basePath: BASE_PATH,
	env: { NEXT_PUBLIC_BASE_PATH: BASE_PATH },
	headers() {
		return Promise.resolve([
			{
				headers: [
					{
						key: "Cache-Control",
						value: "public, max-age=31536000, immutable",
					},
				],
				source: "/media/strip/:path*",
			},
		]);
	},
	/* vercel's services routing doesn't reach /_next/image (apps/web hits the
	   same thing), and the media is already resized, so serve it as is */
	images: {
		remotePatterns: [{ hostname: "i.scdn.co", protocol: "https" }],
		unoptimized: true,
	},
	poweredByHeader: false,
	reactStrictMode: true,
	redirects() {
		return Promise.resolve([
			...aliases.map((alias) => ({
				...alias,
				permanent: false,
			})),
		]);
	},
	rewrites() {
		return Promise.resolve([
			/* dev only: the main site's paths, from its dev server */
			...(dev
				? [
						{
							basePath: false as const,
							destination: `${WEB_ORIGIN}/`,
							source: "/",
						},
						{
							basePath: false as const,
							destination: `${WEB_ORIGIN}/:path`,
							source: "/:path((?!strip(?:/|$)).*)",
						},
					]
				: []),
		]);
	},
};

export default nextConfig;
