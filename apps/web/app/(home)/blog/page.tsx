import type { Metadata } from "next";
import { PostRows } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { listBlogs } from "@/lib/blog";

const description =
	"long posts on mobile, uploads, ar capture and what broke along the way";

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
		<>
			<PageHead
				area="blog"
				label="blog"
				lede="long posts on mobile, uploads, ar capture and the occasional internship story. what broke, and what fixed it."
				note={`${blogs.length} posts`}
				title="writing"
			/>
			<PageSection area="blog">
				<PostRows items={blogs} />
			</PageSection>
		</>
	);
}
