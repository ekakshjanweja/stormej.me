import { createMDX } from "fumadocs-mdx/next";

const workerUrl = (
	process.env.NEXT_PUBLIC_WORKER_URL ??
	(process.env.NODE_ENV === "development"
		? "http://localhost:8787"
		: "https://stormej.jekaksh.workers.dev")
).replace(/\/$/, "");

/* strip (apps/lab) lives under /strip. in production vercel.json routes
   those paths to it, so the two apps are one origin. in dev, the same is
   done here: /strip and everything under it is proxied to the lab's dev
   server (STORMEJ_LAB_ORIGIN, default http://localhost:3001), so the whole
   site browses from this origin as it does live */
const dev = process.env.NODE_ENV === "development";
const labOrigin = (
	process.env.STORMEJ_LAB_ORIGIN ?? "http://localhost:3001"
).replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
	compress: true,

	images: {
		deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
		formats: ["image/avif", "image/webp"],
		imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
		remotePatterns: [
			{ hostname: "cdn.hashnode.com", protocol: "https" },
			{ hostname: "**.hashnode.com", protocol: "https" },
			{ hostname: "api.microlink.io", protocol: "https" },
			{ hostname: "i.ytimg.com", protocol: "https" },
		],
		// the vercel services routing in vercel.json never registers /_next/image,
		// so the optimizer 404s in prod and every non-svg image breaks. serve
		// originals until that routing is fixed.
		unoptimized: true,
	},
	poweredByHeader: false,
	reactStrictMode: true,

	async redirects() {
		return [
			{
				// the project was renamed with its domain, aarthiqai.com
				destination: "/projects/aarthiqai",
				permanent: true,
				source: "/projects/arthiq",
			},
			// the experiments are gone; strip, the one that stayed, is at /strip
			{ destination: "/", permanent: false, source: "/experiments" },
			{
				destination: "/strip",
				permanent: false,
				source: "/experiments/:path+",
			},
		];
	},

	async rewrites() {
		return [
			...(dev
				? [
						{
							destination: `${labOrigin}/strip/:path*`,
							source: "/strip/:path*",
						},
					]
				: []),
			{
				destination: `${workerUrl}/files/:path*`,
				source: "/files/:path*",
			},
			{
				destination: `${workerUrl}/admin/:path*`,
				source: "/admin/:path*",
			},
			{
				destination: `${workerUrl}/api/auth/:path*`,
				// proxied so the better-auth cookie is same-origin with the site
				source: "/api/auth/:path*",
			},
			{
				destination: "https://us-assets.i.posthog.com/static/:path*",
				source: "/ingest/static/:path*",
			},
			{
				destination: "https://us.i.posthog.com/:path*",
				source: "/ingest/:path*",
			},
			{
				destination: "https://us.i.posthog.com/decide",
				source: "/ingest/decide",
			},
		];
	},
};

const withMDX = createMDX();

export default withMDX(nextConfig);
