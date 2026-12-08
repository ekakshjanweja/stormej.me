import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { listBlogs } from "@/lib/blog";

const description = "writing on mobile development, side projects, and life";

export const metadata: Metadata = {
	alternates: { canonical: "/blog" },
	description,
	openGraph: {
		description,
		images: [
			{
				alt: "stormej — blog",
				height: 630,
				url: "/og/blog",
				width: 1200,
			},
		],
		title: "blog | stormej",
		type: "website",
		url: "https://www.stormej.me/blog",
	},
	title: "blog",
	twitter: {
		description,
		images: ["/og/blog"],
		title: "blog | stormej",
	},
};

export default function Blog() {
	const blogs = listBlogs();

	return (
		<div className="sj-column">
			<PageHead meta={`${blogs.length} posts`} title="writing">
				{description}
			</PageHead>
			<ul className="sj-rows">
				{blogs.map((blog) => (
					<li key={blog.slug}>
						<Link className="sj-row" href={blog.url}>
							<span aria-hidden="true" className="sj-sq" />
							<span className="sj-row-title">{blog.title}</span>
							<span className="sj-row-meta">{blog.formattedDate}</span>
							{blog.description && (
								<span className="sj-row-desc">{blog.description}</span>
							)}
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
