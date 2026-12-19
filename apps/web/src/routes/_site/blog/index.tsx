import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { PostRows } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { listBlogs } from "@/lib/blog";
import { pageHead } from "@/lib/head";

const description =
	"long posts on mobile, uploads, ar capture and what broke along the way";

function Blog() {
	const blogs = Route.useLoaderData();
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

const loadBlogs = createServerFn({ method: "GET" }).handler(() => listBlogs());

export const Route = createFileRoute("/_site/blog/")({
	component: Blog,
	head: () =>
		pageHead({
			description,
			image: "/og/blog.png",
			path: "/blog",
			title: "blog",
		}),
	loader: () => loadBlogs(),
});
