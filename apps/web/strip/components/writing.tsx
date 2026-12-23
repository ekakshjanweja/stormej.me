import type { BlogListItem } from "@/lib/blog";
import { formatDownloadsCompact } from "@/lib/huggingface";
import type { PublicationListItem } from "@/lib/publication";
import { readingMinutes } from "@/lib/reading";
import { StripArea } from "./area";
import { PageLink } from "./page-link";

/* the blog and the paper, as the normal home has them: the same posts in
   the same rows, the same live figure. plain anchors, because the two
   layouts never share a document */

export interface StripWriting {
	paper: PublicationListItem | null;
	posts: BlogListItem[];
}

export function BlogPanel({ posts }: { posts: BlogListItem[] }) {
	if (posts.length === 0) {
		return null;
	}
	return (
		<StripArea
			area="blog"
			aria-labelledby="writing-title"
			className="s-blog"
			label="blog"
			note="what broke, and what fixed it"
		>
			<h2 className="area-title" id="writing-title">
				writing
			</h2>
			<ol className="post-lines">
				{posts.map((post) => (
					<li key={post.slug}>
						<PageLink className="post-line" href={post.url} label={post.title}>
							<span className="t">{post.title}</span>
							<span className="m">
								{post.shortDate} · {readingMinutes(post.words)} min
							</span>
						</PageLink>
					</li>
				))}
			</ol>
			<p className="area-more">
				<PageLink className="ln" href="/blog" label="blog">
					every post
				</PageLink>
			</p>
		</StripArea>
	);
}

/** one paper on its own grey panel, led by its live download figure. with
    no figure to show it leads with its title */
export function PaperPanel({ paper }: { paper: PublicationListItem | null }) {
	if (!paper) {
		return null;
	}
	const page = `/publications/${paper.slug}`;
	return (
		<StripArea
			area="publication"
			aria-labelledby="paper-title"
			className="s-paper"
			label="publication"
			note={[paper.venue, paper.year].filter(Boolean).join(", ").toLowerCase()}
		>
			{paper.downloads === undefined ? null : (
				<p className="numeral">
					<b className="numeral-n">{formatDownloadsCompact(paper.downloads)}</b>
					<span className="numeral-cap">
						dataset downloads, live from hugging face
					</span>
				</p>
			)}
			<h2 className="pub-title" id="paper-title">
				<PageLink href={page} label="publication">
					{paper.title}
				</PageLink>
			</h2>
			<p className="pub-by">{paper.authors.join(", ").toLowerCase()}</p>
			<p className="pub-links">
				<PageLink className="ln" href={paper.paperUrl} label="arxiv">
					read on arxiv
				</PageLink>
				{paper.huggingfaceUrl ? (
					<PageLink className="ln" href={paper.huggingfaceUrl} label="dataset">
						{paper.huggingface?.[0]?.label ?? "the"} dataset
					</PageLink>
				) : null}
				<PageLink className="ln" href={page} label="publication">
					the paper, in short
				</PageLink>
			</p>
		</StripArea>
	);
}
