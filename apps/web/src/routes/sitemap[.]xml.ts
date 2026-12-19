import { createFileRoute } from "@tanstack/react-router";
import { listBlogs } from "@/lib/blog";
import { SITE_URL } from "@/lib/head";
import { listProjects } from "@/lib/projects";
import { listPublications } from "@/lib/publication";
import { listTrove } from "@/lib/trove";
import { TROVE_ENABLED } from "@/lib/trove-config";
import { listWork } from "@/lib/work";

const PAGES = [
	"/",
	"/about",
	"/blog",
	"/brand",
	"/gear",
	"/privacy",
	"/projects",
	"/publications",
	"/resume",
	"/terms",
	"/watch",
	"/work",
	...(TROVE_ENABLED ? ["/trove"] : []),
];

const SECTIONS = new Set(["/work", "/projects", "/blog", "/trove", "/watch"]);
const QUIET = new Set(["/gear", "/privacy", "/terms"]);

function priority(path: string) {
	if (path === "/") {
		return "1.0";
	}
	if (SECTIONS.has(path)) {
		return "0.9";
	}
	if (path.split("/").length > 2) {
		return "0.8";
	}
	return QUIET.has(path) ? "0.5" : "0.7";
}

function urls() {
	return [
		...PAGES,
		...listWork().map((item) => item.url),
		...listProjects()
			.filter((item) => !item.hidden)
			.map((item) => item.url),
		...listBlogs().map((item) => item.url),
		...listPublications().map((item) => `/publications/${item.slug}`),
		...(TROVE_ENABLED ? listTrove().map((item) => item.url) : []),
	];
}

function GET() {
	const lastmod = new Date().toISOString();
	const body = urls()
		.map(
			(path) =>
				`<url><loc>${SITE_URL}${path === "/" ? "" : path}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>${priority(path)}</priority></url>`
		)
		.join("\n");
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
		{
			headers: {
				"Cache-Control": "public, max-age=3600",
				"Content-Type": "application/xml; charset=utf-8",
			},
		}
	);
}

export const Route = createFileRoute("/sitemap.xml")({
	server: { handlers: { GET } },
});
