import type { CSSProperties } from "react";
import { Image } from "@/components/site/image";
import { Link } from "@/components/site/link";
import type { BlogListItem } from "@/lib/blog";
import { formatDownloadsCompact } from "@/lib/huggingface";
import type { ProjectListItem } from "@/lib/projects";
import type { PublicationListItem } from "@/lib/publication";
import { readingMinutes } from "@/lib/reading";
import type { TroveListItem } from "@/lib/trove";
import { troveStill } from "@/lib/trove-stills";
import {
	formatVideoDuration,
	type Video,
	videoFrameUrl,
	videoHref,
	videoThumbnailUrl,
} from "@/lib/videos";
import type { WorkListItem } from "@/lib/work";
import { shortWorkName, workYears } from "@/lib/work-format";
import { workScreens } from "@/lib/work-screens";
import { Empty } from "./empty";
import { Odometer } from "./odometer";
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

/** the app a role shipped, as it looks: its two screens, shown in the
    margin when the row is pointed at or focused (the css places and shows
    them). the role's page has them large, so here they're pictures in the
    link, not extra names for it */
export function RoleScreens({ slug }: { slug: string }) {
	const screens = workScreens(slug);
	if (screens.length === 0) {
		return null;
	}
	return (
		<div aria-hidden="true" className="row-preview">
			{screens.map((screen) => (
				<Plate aspect={1170 / 2532} className="row-peek" key={screen.caption}>
					<PlateImage alt="" sizes="144px" src={screen.src} />
				</Plate>
			))}
		</div>
	);
}

/** the posts, every one the same and simple (ekaksh: "the blog one should
    be simple one max two line texts"): the title, held to two lines, and
    its date and reading time as a quiet line beside it. no description, no
    larger first post, no marker. the same form on the home and on /blog */
export function PostRows({ items }: { items: BlogListItem[] }) {
	if (items.length === 0) {
		return (
			<Empty area="blog" line="nothing written here yet. soon, probably." />
		);
	}
	return (
		<ol className="post-lines">
			{items.map((post) => (
				<li key={post.slug}>
					<Link className="post-line" href={post.url}>
						<span className="t">{post.title}</span>
						<span className="m">
							{post.shortDate} · {readingMinutes(post.words)} min
						</span>
						<span aria-hidden="true" className="go-arrow post-go">
							→
						</span>
					</Link>
				</li>
			))}
		</ol>
	);
}

/** the projects that aren't features, small and close together: a name and
    what it is on one line, what it does under it */
export function ProjectIndex({ items }: { items: ProjectListItem[] }) {
	return (
		<ol className="project-index">
			{items.map((project) => (
				<li key={project.slug}>
					<Link className="project-entry" href={project.url}>
						<span className="name">
							<span className="ln">{project.title}</span>
						</span>
						<span className="desc">
							{project.subtitle ?? project.description}
						</span>
						<span className="label">
							{[project.kind, project.year ?? "earlier"]
								.filter(Boolean)
								.join(", ")}
						</span>
					</Link>
				</li>
			))}
		</ol>
	);
}

/** the trove as a wall: each piece shown as it looks in an app, at a size
    that suits it, with its file and length under it. a piece with nothing
    to show (the agent prompt) is a line of its own at the foot */
export function Pieces({ items }: { items: TroveListItem[] }) {
	if (items.length === 0) {
		return (
			<Empty
				area="trove"
				line="the trove is empty right now. pieces come back soon."
			/>
		);
	}
	const shown = items.filter((piece) => troveStill(piece.slug));
	const unseen = items.filter((piece) => !troveStill(piece.slug));
	return (
		<>
			<ul className="pieces">
				{shown.map((piece) => (
					<Specimen key={piece.slug} piece={piece} />
				))}
			</ul>
			<ul className="piece-lines">
				{unseen.map((piece) => (
					<li key={piece.slug}>
						<Link className="piece-line" href={piece.url}>
							<span className="name">
								<span className="ln">{piece.title}</span>
							</span>
							<span className="desc">{piece.description}</span>
							<span className="piece-file">{pieceFile(piece)}</span>
						</Link>
					</li>
				))}
			</ul>
		</>
	);
}

const pieceFile = (piece: TroveListItem) =>
	piece.sourceFile
		? `${piece.sourceFile.split("/").pop()}, ${piece.lines} lines`
		: "llms.txt, an agent prompt";

function Specimen({ piece }: { piece: TroveListItem }) {
	const picture = troveStill(piece.slug);
	if (!picture) {
		return null;
	}
	return (
		<li data-shape={picture.shape}>
			<Link className="piece" href={piece.url}>
				<span
					className="piece-still"
					style={{ "--fill": picture.fill } as CSSProperties}
				>
					<PlateImage
						alt={picture.alt}
						sizes="(max-width: 640px) 100vw, 40vw"
						src={picture.src}
					/>
				</span>
				<span className="name">
					<span className="ln">{piece.title}</span>
				</span>
				<span className="piece-file">{pieceFile(piece)}</span>
			</Link>
		</li>
	);
}

/** a film's name and how long it runs, under its picture: laid over it, the
    length covered what the thumbnails say */
function FilmText({ film }: { film: Video }) {
	return (
		<>
			<span className="name">
				<span className="ln">{film.title.toLowerCase()}</span>
				<span className="sr-only"> (opens youtube)</span>
			</span>
			<span className="film-run">
				{formatVideoDuration(film.durationSeconds)}
			</span>
		</>
	);
}

/** the film the page opens on, large */
export function FilmLead({ film }: { film: Video }) {
	return (
		<a
			className="film film-lead"
			href={videoHref(film.id)}
			rel="noopener noreferrer"
			target="_blank"
		>
			<Plate>
				<Image
					alt=""
					height={720}
					priority
					src={videoFrameUrl(film.id)}
					width={1280}
				/>
			</Plate>
			<FilmText film={film} />
		</a>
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
						</Plate>
						<FilmText film={film} />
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
					<b className="numeral-n">
						<Odometer value={formatDownloadsCompact(paper.downloads)} />
					</b>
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
