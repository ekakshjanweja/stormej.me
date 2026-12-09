import Image from "next/image";
import Link from "next/link";
import type { BlogListItem } from "@/lib/blog";
import { formatDownloadsCompact } from "@/lib/huggingface";
import type { ProjectListItem } from "@/lib/projects";
import type { PublicationListItem } from "@/lib/publication";
import { readingMinutes } from "@/lib/reading";
import type { TroveListItem } from "@/lib/trove";
import {
	formatVideoDuration,
	type Video,
	videoHref,
	videoThumbnailUrl,
} from "@/lib/videos";
import { workScreens } from "@/lib/wall";
import { shortWorkName, type WorkListItem, workYears } from "@/lib/work";
import { Empty } from "./empty";
import { Plate, PlateImage } from "./plate";

/* the list forms every index and the home share. each takes its items, so
   an empty list renders its designed empty state (see /dev/states) */

export function WorkRows({ items }: { items: WorkListItem[] }) {
	if (items.length === 0) {
		return <Empty area="work" line="no roles to show yet." />;
	}
	return (
		<ol className="rows">
			{items.map((item) => (
				<li key={item.slug}>
					<Link className="row" href={item.url}>
						<span className="when">
							{workYears(item.startDate, item.endDate)}
						</span>
						<span className="main">
							<span className="name">
								<span className="ln">{shortWorkName(item.title)}</span>
							</span>
							{item.description ? (
								<span className="desc">{item.description}</span>
							) : null}
						</span>
						<span className="side">{item.role}</span>
						<RoleScreens slug={item.slug} />
					</Link>
				</li>
			))}
		</ol>
	);
}

/** the app a role shipped, as it looks: two phone screens set in the
    ledger row beside the role, small, the work section's own form (the
    projects wall is for things made on my own). the role's page has them
    large, so here they're pictures in the link, not extra names for it */
function RoleScreens({ slug }: { slug: string }) {
	const screens = workScreens(slug);
	if (screens.length === 0) {
		return null;
	}
	return (
		<div aria-hidden="true" className="row-shots">
			{screens.map((screen) => (
				<Plate aspect={1170 / 2532} className="row-shot" key={screen.caption}>
					<PlateImage alt="" sizes="96px" src={screen.src} />
				</Plate>
			))}
		</div>
	);
}

/** the home's posts: every one the same, two to a row like a pinned stack
    of slips, so the blog reads apart from the work ledger above it by its
    form, not by one post set larger */
function PostSlips({ items }: { items: BlogListItem[] }) {
	return (
		<ol className="post-slips">
			{items.map((post) => (
				<li key={post.slug}>
					<Link className="post-slip" href={post.url}>
						<span className="when">
							{post.shortDate} · {readingMinutes(post.words)} min
						</span>
						<span className="name">
							<span className="ln">{post.title}</span>
						</span>
					</Link>
				</li>
			))}
		</ol>
	);
}

export function PostRows({
	items,
	lead = true,
	slips = false,
}: {
	items: BlogListItem[];
	/** the newest post set larger with its line */
	lead?: boolean;
	/** every post the same, as slips (the home) */
	slips?: boolean;
}) {
	if (items.length === 0) {
		return (
			<Empty area="blog" line="nothing written here yet. soon, probably." />
		);
	}
	if (slips) {
		return <PostSlips items={items} />;
	}
	const [first, ...rest] = items;
	const compact = lead ? rest : items;
	return (
		<>
			{lead && first ? (
				<ol className="rows">
					<li>
						<Link className="row row-lead" href={first.url}>
							<span className="when">{first.shortDate}</span>
							<span className="main">
								<span className="name">
									<span className="ln">{first.title}</span>
								</span>
								{first.description ? (
									<span className="desc">{first.description}</span>
								) : null}
							</span>
							<span className="side mono">
								{readingMinutes(first.words)} min
							</span>
						</Link>
					</li>
				</ol>
			) : null}
			{compact.length > 0 ? (
				<ol className="rows rows-compact">
					{compact.map((post) => (
						<li key={post.slug}>
							<Link className="row" href={post.url}>
								<span className="when">{post.shortDate}</span>
								<span className="main">
									<span className="name">
										<span className="ln">{post.title}</span>
									</span>
								</span>
								<span className="side mono">
									{readingMinutes(post.words)} min
								</span>
							</Link>
						</li>
					))}
				</ol>
			) : null}
		</>
	);
}

export function ProjectRows({ items }: { items: ProjectListItem[] }) {
	if (items.length === 0) {
		return null;
	}
	return (
		<ol className="rows rows-compact">
			{items.map((project) => (
				<li key={project.slug}>
					<Link className="row" href={project.url}>
						<span className="when">
							{project.year ? String(project.year) : "earlier"}
						</span>
						<span className="main">
							<span className="name">
								<span className="ln">{project.title}</span>
							</span>
							{project.subtitle || project.description ? (
								<span className="desc">
									{project.subtitle ?? project.description}
								</span>
							) : null}
						</span>
						<span className="side mono">{project.kind ?? ""}</span>
					</Link>
				</li>
			))}
		</ol>
	);
}

export function Pieces({ items }: { items: TroveListItem[] }) {
	if (items.length === 0) {
		return (
			<Empty
				area="trove"
				line="the trove is empty right now. pieces come back soon."
			/>
		);
	}
	return (
		<ul className="pieces">
			{items.map((piece) => (
				<li key={piece.slug}>
					<div className="piece">
						<p className="piece-file">
							<span className="piece-path">
								{piece.sourceFile ?? "llms.txt"}
							</span>
							<span>
								{piece.lines ? `${piece.lines} lines` : "agent prompt"}
							</span>
						</p>
						<span className="name">
							<Link href={piece.url}>
								<span className="ln">{piece.title}</span>
							</Link>
						</span>
						<p className="desc">{piece.description}</p>
						<span className="tags">
							{piece.tech.slice(0, 3).map((tech) => (
								<span className="tag" key={tech}>
									{tech}
								</span>
							))}
						</span>
					</div>
				</li>
			))}
		</ul>
	);
}

export function Films({ items }: { items: Video[] }) {
	if (items.length === 0) {
		return <Empty area="watch" line="no videos up yet." />;
	}
	return (
		<ul className="films">
			{items.map((film) => (
				<li key={film.id}>
					<a
						className="film"
						href={videoHref(film.id)}
						rel="noopener noreferrer"
						target="_blank"
					>
						<Plate>
							<Image
								alt=""
								height={360}
								src={videoThumbnailUrl(film.id)}
								width={480}
							/>
							<span className="film-run">
								{formatVideoDuration(film.durationSeconds)}
							</span>
						</Plate>
						<span className="name">
							<span className="ln">{film.title.toLowerCase()}</span>
							<span className="sr-only"> (opens youtube)</span>
						</span>
					</a>
				</li>
			))}
		</ul>
	);
}

/** one paper: the live download figure, then the title, authors and links.
    when hugging face doesn't answer the figure says what it is instead */
export function Paper({
	headingLevel = 2,
	paper,
}: {
	headingLevel?: 2 | 3;
	paper: PublicationListItem;
}) {
	const Heading = headingLevel === 2 ? "h2" : "h3";
	return (
		<div className="pub">
			{paper.downloads === undefined ? (
				<p className="numeral numeral-quiet">
					<b className="numeral-n">dataset</b>
					<span className="numeral-cap">
						the download count loads from hugging face
					</span>
				</p>
			) : (
				<p className="numeral">
					<b className="numeral-n">{formatDownloadsCompact(paper.downloads)}</b>
					<span className="numeral-cap">
						dataset downloads, live from hugging face
					</span>
				</p>
			)}
			<div>
				<Heading className="pub-title">
					<Link href={`/publications/${paper.slug}`}>{paper.title}</Link>
				</Heading>
				<p className="pub-by">{paper.authors.join(", ").toLowerCase()}</p>
				<p className="pub-links">
					<a
						className="ln"
						href={paper.paperUrl}
						rel="noopener noreferrer"
						target="_blank"
					>
						read on arxiv
					</a>
					{paper.huggingfaceUrl ? (
						<a
							className="ln"
							href={paper.huggingfaceUrl}
							rel="noopener noreferrer"
							target="_blank"
						>
							{paper.huggingface?.[0]?.label ?? "the"} dataset
						</a>
					) : null}
					<Link className="ln" href={`/publications/${paper.slug}`}>
						the paper, in short
					</Link>
				</p>
			</div>
		</div>
	);
}
