import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import browserCollections from "collections/browser";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import { hasLeadFigure, LeadFigure } from "@/components/site/lead-figure";
import { type PostEnd, PostLayout } from "@/components/site/post-layout";
import { listBlogs } from "@/lib/blog";
import { pageHead } from "@/lib/head";
import { readingMinutes } from "@/lib/reading";
import {
	buildBlogPostingSchema,
	buildBreadcrumbSchema,
	jsonLd,
} from "@/lib/schema";
import { source } from "@/lib/source";
import { tocFrom } from "@/lib/toc";

interface BlogPost {
	date?: string;
	description?: string;
	end: PostEnd[];
	minutes: number | null;
	path: string;
	slug: string;
	title: string;
}

const loadPost = createServerFn({ method: "GET" })
	.validator((slug: string) => slug)
	.handler(({ data: slug }): BlogPost => {
		const page = source.getPage([slug]);
		if (!page) {
			throw notFound();
		}
		const { title, description, date } = page.data as {
			title: string;
			description?: string;
			date?: string;
		};

		/* the posts either side of this one, newest first */
		const posts = listBlogs();
		const index = posts.findIndex((post) => post.slug === slug);
		const self = posts[index];
		const older = posts[index + 1];
		const newer = index > 0 ? posts[index - 1] : undefined;
		const end = [
			older
				? {
						href: older.url,
						kicker: `before this, ${older.formattedDate.toLowerCase()}`,
						title: older.title,
					}
				: null,
			newer
				? {
						href: newer.url,
						kicker: `after this, ${newer.formattedDate.toLowerCase()}`,
						title: newer.title,
					}
				: null,
			{ href: "/blog", kicker: "all writing", title: "back to the blog" },
		]
			.filter((item) => item !== null)
			.slice(0, 2);

		return {
			date,
			description,
			end,
			minutes: self ? readingMinutes(self.words) : null,
			path: page.path,
			slug,
			title,
		};
	});

const clientLoader = browserCollections.docs.createClientLoader<BlogPost>({
	component: ({ default: MDX, toc }, post) => {
		const dateText = post.date
			? new Date(post.date)
					.toLocaleDateString("en-US", {
						day: "numeric",
						month: "long",
						year: "numeric",
					})
					.toLowerCase()
			: null;
		return (
			<PostLayout
				area="blog"
				areaHref="/blog"
				areaLabel="blog"
				end={post.end}
				head={hasLeadFigure(post.slug) ? <LeadFigure slug={post.slug} /> : null}
				lede={post.description}
				meta={[
					dateText ? (
						<time dateTime={post.date} key="date">
							{dateText}
						</time>
					) : null,
					post.minutes ? `${post.minutes} min read` : null,
				].filter(Boolean)}
				title={post.title}
				toc={tocFrom(toc)}
			>
				<MDX components={getMDXComponents()} />
			</PostLayout>
		);
	},
	id: "blog",
});

export const Route = createFileRoute("/_site/blog/$slug")({
	component: BlogPostPage,
	head: ({ loaderData, params }) =>
		pageHead({
			description: loaderData?.description,
			image: `/og/blog/${params.slug}.png`,
			path: `/blog/${params.slug}`,
			publishedTime: loaderData?.date,
			title: loaderData?.title,
			type: "article",
		}),
	/* typed in full so its data types head() and the page, whatever the key order */
	loader: async ({
		params,
	}: {
		params: { slug: string };
	}): Promise<BlogPost> => {
		const post = await loadPost({ data: params.slug });
		await clientLoader.preload(post.path);
		return post;
	},
});

function BlogPostPage() {
	const post = Route.useLoaderData();
	const Body = clientLoader.getComponent(post.path);
	const schemas = [
		buildBlogPostingSchema({
			date: post.date,
			description: post.description,
			slug: post.slug,
			title: post.title,
		}),
		buildBreadcrumbSchema([
			{ name: "home", url: "/" },
			{ name: "blog", url: "/blog" },
			{ name: post.title, url: `/blog/${post.slug}` },
		]),
	];
	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd()
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="blog" slug={post.slug} title={post.title} />
			<Body {...post} />
		</>
	);
}
