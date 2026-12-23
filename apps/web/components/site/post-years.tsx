import { Link } from "@/components/site/link";
import type { BlogListItem } from "@/lib/blog";
import { readingMinutes } from "@/lib/reading";
import { hasLeadFigure, LeadFigure } from "./lead-figure";
import { PostRows } from "./lists";

/* the blog as a front page: the newest post headlines it, and every other
   one sits under its year */

function Headline({ post }: { post: BlogListItem }) {
	return (
		<Link
			className="headline"
			data-drawn={hasLeadFigure(post.slug) ? "" : undefined}
			href={post.url}
		>
			<h2 className="headline-title">{post.title}</h2>
			<LeadFigure slug={post.slug} />
			<p className="headline-line">{post.description}</p>
			<p className="headline-meta">
				the newest, {post.shortDate} · {readingMinutes(post.words)} min{" "}
				<span aria-hidden="true" className="go-arrow">
					→
				</span>
			</p>
		</Link>
	);
}

/** posts newest first, gathered by the year they came out. one with no date
    goes under "undated" */
function byYear(posts: BlogListItem[]): [string, BlogListItem[]][] {
	const years = new Map<string, BlogListItem[]>();
	for (const post of posts) {
		const year = post.date?.slice(0, 4) ?? "undated";
		years.set(year, [...(years.get(year) ?? []), post]);
	}
	return [...years];
}

export function PostYears({ posts }: { posts: BlogListItem[] }) {
	const [newest, ...earlier] = posts;
	if (!newest) {
		return <PostRows items={[]} />;
	}
	return (
		<>
			<Headline post={newest} />
			{byYear(earlier).map(([year, items]) => (
				<section aria-labelledby={`y-${year}`} className="post-year" key={year}>
					<h2 className="post-year-n" id={`y-${year}`}>
						{year}
					</h2>
					<PostRows items={items} />
				</section>
			))}
		</>
	);
}
