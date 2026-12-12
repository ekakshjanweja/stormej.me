import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentViewTracker } from "@/components/analytics/content-view-tracker";
import { getMDXComponents } from "@/components/mdx";
import { PostLayout } from "@/components/site/post-layout";
import { listBlogs } from "@/lib/blog";
import { readingMinutes } from "@/lib/reading";
import {
	buildBlogPostingSchema,
	buildBreadcrumbSchema,
	jsonLd,
} from "@/lib/schema";
import { source } from "@/lib/source";
import { tocFrom } from "@/lib/toc";

interface PageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	return source.generateParams().map(({ slug }) => ({
		slug: slug?.[0] ?? "",
	}));
}

export async function generateMetadata({
	params,
}: PageProps): Promise<Metadata> {
	const { slug } = await params;
	const page = source.getPage([slug]);
	if (!page) {
		notFound();
	}

	const { title, description, date } = page.data as {
		title: string;
		description?: string;
		date?: string;
	};

	const canonical = `/blog/${slug}`;
	const ogImage = `/og/blog/${slug}`;

	return {
		alternates: { canonical },
		description,
		openGraph: {
			description,
			images: [{ alt: title, height: 630, url: ogImage, width: 1200 }],
			publishedTime: date,
			title,
			type: "article",
			url: canonical,
		},
		title,
		twitter: {
			description,
			images: [ogImage],
			title,
		},
	};
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;
	const page = source.getPage([slug]);
	if (!page) {
		notFound();
	}

	const MDX = page.data.body;

	const dateText = page.data.date
		? new Date(page.data.date)
				.toLocaleDateString("en-US", {
					day: "numeric",
					month: "long",
					year: "numeric",
				})
				.toLowerCase()
		: null;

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

	const schemas = [
		buildBlogPostingSchema({
			date: page.data.date,
			description: page.data.description,
			slug,
			title: page.data.title,
		}),
		buildBreadcrumbSchema([
			{ name: "home", url: "/" },
			{ name: "blog", url: "/blog" },
			{ name: page.data.title, url: `/blog/${slug}` },
		]),
	];

	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd(); next has no other way to emit structured data
				dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }}
				type="application/ld+json"
			/>
			<ContentViewTracker kind="blog" slug={slug} title={page.data.title} />
			<PostLayout
				area="blog"
				areaHref="/blog"
				areaLabel="blog"
				end={end}
				lede={page.data.description}
				meta={[
					dateText ? (
						<time dateTime={page.data.date} key="date">
							{dateText}
						</time>
					) : null,
					self ? `${readingMinutes(self.words)} min read` : null,
				].filter(Boolean)}
				title={page.data.title}
				toc={tocFrom(page.data.toc)}
			>
				<MDX
					components={getMDXComponents({
						a: createRelativeLink(source, page),
					})}
				/>
			</PostLayout>
		</>
	);
}
