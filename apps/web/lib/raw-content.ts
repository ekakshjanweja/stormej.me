/* the mdx sources as text, bundled at build time, for what reads the words
   themselves (reading time, the trove's llms.txt): there is no filesystem
   in a worker */

const blogs = import.meta.glob<string>("/content/blogs/*.mdx", {
	eager: true,
	import: "default",
	query: "?raw",
});

const trove = import.meta.glob<string>("/content/trove/*.mdx", {
	eager: true,
	import: "default",
	query: "?raw",
});

export const rawBlog = (slug: string): string | undefined =>
	blogs[`/content/blogs/${slug}.mdx`];

export const rawTrove = (slug: string): string | undefined =>
	trove[`/content/trove/${slug}.mdx`];

const work = import.meta.glob<string>("/content/work/*.mdx", {
	eager: true,
	import: "default",
	query: "?raw",
});

export const rawWork = (slug: string): string | undefined =>
	work[`/content/work/${slug}.mdx`];
