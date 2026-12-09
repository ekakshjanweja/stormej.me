import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Wall } from "@/components/home/wall";
import { YearGraph } from "@/components/home/year-graph";
import { AreaSection } from "@/components/site/area-section";
import { Clock } from "@/components/site/clock";
import { DrawOn } from "@/components/site/draw-on";
import { Plate } from "@/components/site/plate";
import { TrackedLink } from "@/components/site/tracked-link";
import { listBlogs } from "@/lib/blog";
import { cal, mailTo, resume } from "@/lib/constants/links";
import { ELSEWHERE } from "@/lib/elsewhere";
import { homeContents, padCount } from "@/lib/home";
import { formatDownloadsCompact } from "@/lib/huggingface";
import { listPublications, withHuggingFaceDownloads } from "@/lib/publication";
import { readingMinutes } from "@/lib/reading";
import { buildProfilePageSchema, jsonLd, SITE_TAGLINE } from "@/lib/schema";
import { listTrove } from "@/lib/trove";
import {
	formatVideoDuration,
	listVideos,
	videoHref,
	videoThumbnailUrl,
} from "@/lib/videos";
import { listWall } from "@/lib/wall";
import {
	listWork,
	listWorkForHome,
	shortWorkName,
	workYears,
} from "@/lib/work";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
	openGraph: {
		images: [
			{
				alt: `ekaksh janweja — ${SITE_TAGLINE}`,
				height: 630,
				url: "/og/home",
				width: 1200,
			},
		],
		url: "https://www.stormej.me",
	},
	twitter: {
		images: ["/og/home"],
	},
};

const STATEMENT =
	"early-stage engineer building products from idea to production.";
const LEDE =
	"i work across product, and engineering to turn messy ideas into fast, polished software that people actually use.";

const HOME_POSTS = 4;
const HOME_PIECES = 2;
const HOME_FILMS = 3;

function Hero() {
	const contents = homeContents();
	return (
		<section aria-labelledby="statement" className="wrap cols hero">
			<div className="hero-copy">
				<h1 className="statement" id="statement">
					{STATEMENT}
				</h1>
				<p className="lede">{LEDE}</p>
				<div className="actions a-about">
					<TrackedLink
						className="btn btn-solid"
						event="cta_clicked"
						href={cal}
						properties={{ location: "hero", target: "cal" }}
					>
						get in touch
					</TrackedLink>
					<TrackedLink
						className="ln"
						event="cta_clicked"
						href={resume}
						properties={{ location: "hero", target: "resume" }}
					>
						resume
					</TrackedLink>
				</div>
				<dl className="facts">
					<div>
						<dt>based in</dt>
						<dd>new delhi</dd>
					</div>
					<div>
						<dt>local time</dt>
						<dd>
							<Clock className="clock" />
						</dd>
					</div>
					<div>
						<dt>works on</dt>
						<dd>product / mobile / ai</dd>
					</div>
				</dl>
			</div>
			<nav aria-labelledby="contents-cap" className="book">
				<h2 className="book-cap" id="contents-cap">
					contents
				</h2>
				<ol>
					{contents.map((line) => (
						<li key={line.area}>
							<a className={`a-${line.area}`} href={`#${line.area}`}>
								<span className="mark">{line.label}</span>
								<span className="what">{line.what}</span>
								<span aria-hidden="true" className="leader" />
								<span className="n">
									<span className="sr-only">, </span>
									{padCount(line.count)}
								</span>
							</a>
						</li>
					))}
				</ol>
			</nav>
		</section>
	);
}

function WorkArea() {
	const all = listWork();
	const home = listWorkForHome();
	const first = Math.min(...all.map((item) => item.startDate.getFullYear()));
	return (
		<AreaSection
			area="work"
			id="work"
			label="work"
			note={`${all.length} roles, ${first} to now`}
			title="mostly mobile, from the first hire up"
		>
			<ol className="rows">
				{home.map((item) => (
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
						</Link>
					</li>
				))}
			</ol>
			<p className="area-more">
				<Link className="ln" href="/work">
					all {all.length} roles
				</Link>
			</p>
		</AreaSection>
	);
}

function ProjectsArea() {
	const rows = listWall();
	return (
		<AreaSection
			area="projects"
			id="projects"
			label="projects"
			note="the work, as it looks running. point at an entry to light its screens"
			wide
		>
			<div className="area-head">
				<h2 className="area-title" id="projects-h">
					a light remote, a mac app, a loan planner, an inbox you talk to, and
					the apps i built at work
				</h2>
				<Link className="ln" href="/projects">
					every project
				</Link>
			</div>
			<Wall rows={rows} />
		</AreaSection>
	);
}

function BlogArea() {
	const posts = listBlogs().slice(0, HOME_POSTS);
	const [lead, ...rest] = posts;
	return (
		<AreaSection
			area="blog"
			id="blog"
			label="blog"
			note="what broke, and what fixed it"
		>
			<ol className="rows">
				{lead ? (
					<li>
						<Link className="row row-lead" href={lead.url}>
							<span className="when">{lead.shortDate}</span>
							<span className="main">
								<span className="name">
									<span className="ln">{lead.title}</span>
								</span>
								{lead.description ? (
									<span className="desc">{lead.description}</span>
								) : null}
							</span>
							<span className="side mono">
								{readingMinutes(lead.words)} min
							</span>
						</Link>
					</li>
				) : null}
			</ol>
			<ol className="rows rows-compact">
				{rest.map((post) => (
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
			<p className="area-more">
				<Link className="ln" href="/blog">
					every post
				</Link>
			</p>
		</AreaSection>
	);
}

async function PublicationArea() {
	const [paper] = await withHuggingFaceDownloads(listPublications());
	if (!paper) {
		return null;
	}
	return (
		<div className="band">
			<AreaSection
				area="publication"
				id="publication"
				label="publication"
				note={[paper.venue, paper.year]
					.filter(Boolean)
					.join(", ")
					.toLowerCase()}
			>
				<div className="pub">
					{paper.downloads === undefined ? (
						<p className="numeral numeral-quiet">
							<b className="numeral-n">dataset</b>
							<span className="numeral-cap">
								downloads load from hugging face
							</span>
						</p>
					) : (
						<p className="numeral">
							<b className="numeral-n">
								{formatDownloadsCompact(paper.downloads)}
							</b>
							<span className="numeral-cap">
								dataset downloads, live from hugging face
							</span>
						</p>
					)}
					<div>
						<h2 className="pub-title" id="publication-h">
							<Link href={`/publications/${paper.slug}`}>{paper.title}</Link>
						</h2>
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
									{paper.huggingface?.[0]?.label ?? "the dataset"} dataset
								</a>
							) : null}
							<Link className="ln" href={`/publications/${paper.slug}`}>
								the paper, in short
							</Link>
						</p>
					</div>
				</div>
			</AreaSection>
		</div>
	);
}

function TroveArea() {
	const pieces = listTrove().slice(0, HOME_PIECES);
	if (pieces.length === 0) {
		return null;
	}
	return (
		<AreaSection
			area="trove"
			id="trove"
			label="trove"
			note="copy them, no package to install"
			title="flutter pieces, free to take"
		>
			<ul className="pieces">
				{pieces.map((piece) => (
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
			<p className="area-more">
				<Link className="ln" href="/trove">
					the whole trove
				</Link>
			</p>
		</AreaSection>
	);
}

function WatchArea() {
	const films = listVideos().slice(0, HOME_FILMS);
	return (
		<AreaSection
			area="watch"
			id="watch"
			label="watch"
			note="on youtube"
			title="if you'd rather watch than read"
			wide
		>
			<ul className="films">
				{films.map((film) => (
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
							</span>
						</a>
					</li>
				))}
			</ul>
			<p className="area-more">
				<Link className="ln" href="/watch">
					all {listVideos().length} videos
				</Link>
			</p>
		</AreaSection>
	);
}

function AboutArea() {
	return (
		<AreaSection
			area="about"
			id="about"
			label="about"
			note="new delhi, ist"
			title="ekaksh janweja, stormej most places"
		>
			<p className="about-text">
				i work across product, mobile and ai: consumer apps, developer tools,
				and the odd thing that probably doesn't need to exist but was fun to
				build.
			</p>
			<p className="about-text">
				the fastest way to reach me is{" "}
				<a className="ln" href={mailTo}>
					email
				</a>
				, or read the{" "}
				<Link className="ln" href="/about">
					longer version
				</Link>
				.
			</p>
			<ul className="elsewhere">
				{ELSEWHERE.map((place) => (
					<li key={place.label}>
						<TrackedLink
							event="social_link_clicked"
							href={place.href}
							properties={{ platform: place.label }}
						>
							<span className="k">{place.label}</span>
							<span className="v">{place.handle}</span>
						</TrackedLink>
					</li>
				))}
			</ul>
			<YearGraph />
		</AreaSection>
	);
}

export default function Home() {
	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd(); next has no other way to emit structured data
				dangerouslySetInnerHTML={{ __html: jsonLd(buildProfilePageSchema()) }}
				type="application/ld+json"
			/>
			<DrawOn />
			<Hero />
			<WorkArea />
			<ProjectsArea />
			<BlogArea />
			<PublicationArea />
			<TroveArea />
			<WatchArea />
			<AboutArea />
		</>
	);
}
