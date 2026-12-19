/* a page's frontmatter as plain data, for a route loader to send to the
   client: fumadocs' page.data also carries the compiled body, toc and
   search data, which the client loads with the mdx chunk instead */

const COMPILED = new Set([
	"_exports",
	"body",
	"extractedReferences",
	"info",
	"structuredData",
	"toc",
]);

export function plainFrontmatter<T>(data: object): T {
	return Object.fromEntries(
		Object.entries(data).filter(
			([key, value]) => !COMPILED.has(key) && typeof value !== "function"
		)
	) as T;
}
