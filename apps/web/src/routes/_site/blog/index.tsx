import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { PostYears } from "@/components/site/post-years";
import { listBlogs } from "@/lib/blog";
import { pageHead } from "@/lib/head";

const description =
	"long posts on mobile, uploads, ar capture and what broke along the way";

function Blog() {
	const blogs = Route.useLoaderData();
	return (
		<div className="wrap front a-blog">
			<header className="front-head">
				<div className="home-tag draw">
					<span className="mark">blog</span>
					<p className="note">{blogs.length} posts</p>
				</div>
				<h1 className="front-title">writing</h1>
				<p className="front-lede">
					long posts on mobile, uploads, ar capture and the occasional
					internship story. what broke, and what fixed it.
				</p>
			</header>
			<PostYears posts={blogs} />
		</div>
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
