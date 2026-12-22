import { Features } from "@/components/home/features";
import { YearGraph, type YearGraphData } from "@/components/home/year-graph";
import { AreaSection } from "@/components/site/area-section";
import { Clock } from "@/components/site/clock";
import { Link } from "@/components/site/link";
import {
	Paper,
	PostRows,
	RoleScreens,
	WorkRows,
} from "@/components/site/lists";
import { TrackedLink } from "@/components/site/tracked-link";
import type { BlogListItem } from "@/lib/blog";
import { cal, resume } from "@/lib/constants/links";
import { type ContentsLine, padCount } from "@/lib/home";
import type { PublicationListItem } from "@/lib/publication";
import { buildProfilePageSchema, jsonLd } from "@/lib/schema";
import type { Feature } from "@/lib/showcase";
import type { WorkListItem } from "@/lib/work";
import { shortWorkName, workYears } from "@/lib/work-format";

export interface ClassicHomeData {
	contents: ContentsLine[];
	features: Feature[];
	paper: PublicationListItem | null;
	posts: BlogListItem[];
	work: { count: number; firstYear: number; rows: WorkListItem[] };
	year: YearGraphData | null;
}

const STATEMENT =
	"founding engineer building products from idea to production.";
const LEDE =
	"i work across product and engineering, turning messy ideas into fast, polished software that people actually use.";

function Hero({ contents }: { contents: ContentsLine[] }) {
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
							<a className={`a-${line.area}`} href={line.href}>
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

/** the head of a home section that runs the full measure: its mark and a
    line, then the title with the way to the rest at its far end */
function SectionHead({
	href,
	id,
	label,
	more,
	note,
	title,
}: {
	href: string;
	id: string;
	label: string;
	more: string;
	note: string;
	title: string;
}) {
	return (
		<header className="home-head">
			<div className="home-tag draw">
				<span className="mark">{label}</span>
				<p className="note">{note}</p>
			</div>
			<h2 className="area-title" id={`${id}-h`}>
				{title}
			</h2>
			<Link className="ln" href={href}>
				{more}
			</Link>
		</header>
	);
}

/** the teams as a roll across the page: each name as large as a page title,
    what it was beside it, the app's screens between the two on hover */
function WorkArea({ work }: { work: ClassicHomeData["work"] }) {
	return (
		<section
			aria-labelledby="work-h"
			className="wrap home-section a-work"
			data-area=""
			id="work"
		>
			<SectionHead
				href="/work"
				id="work"
				label="work"
				more={`all ${work.count} roles`}
				note={`${work.count} roles, ${work.firstYear} to now`}
				title="from flutter intern to founding engineer"
			/>
			{work.rows.length === 0 ? (
				<WorkRows items={[]} />
			) : (
				<ol className="roll">
					{work.rows.map((item) => (
						<li key={item.slug}>
							<Link className="roll-row" href={item.url}>
								<span className="roll-name">
									<span className="ln">{shortWorkName(item.title)}</span>
								</span>
								<span className="roll-text">
									<span className="roll-meta">
										<span>{item.role}</span>
										<span className="label">
											{workYears(item.startDate, item.endDate)}
										</span>
									</span>
									<span className="roll-desc">{item.description}</span>
								</span>
								<RoleScreens slug={item.slug} />
							</Link>
						</li>
					))}
				</ol>
			)}
		</section>
	);
}

function ProjectsArea({ features }: { features: Feature[] }) {
	return (
		<AreaSection
			area="projects"
			id="projects"
			label="projects"
			note="things i made on my own. three here, the rest on the projects page"
			wide
		>
			<div className="area-head">
				<h2 className="area-title" id="projects-h">
					made on my own
				</h2>
				<Link className="ln" href="/projects">
					every project
				</Link>
			</div>
			<Features compact items={features} />
		</AreaSection>
	);
}

/** the posts at the full measure, every one the same: when, what, how long */
function BlogArea({ posts }: { posts: BlogListItem[] }) {
	return (
		<section
			aria-labelledby="blog-h"
			className="wrap home-section home-blog a-blog"
			data-area=""
			id="blog"
		>
			<SectionHead
				href="/blog"
				id="blog"
				label="blog"
				more="every post"
				note="what broke, and what fixed it"
				title="writing"
			/>
			<PostRows items={posts} />
		</section>
	);
}

/** the paper on its band: its live figure on the page's left edge, as tall
    as the title beside it */
function PublicationArea({ paper }: { paper: PublicationListItem | null }) {
	if (!paper) {
		return null;
	}
	return (
		<div className="band">
			<section
				aria-label="publication"
				className="wrap home-section home-paper a-publication"
				data-area=""
				id="publication"
			>
				<div className="home-tag draw">
					<span className="mark">publication</span>
					<p className="note">
						{[paper.venue, paper.year].filter(Boolean).join(", ").toLowerCase()}
					</p>
				</div>
				<Paper paper={paper} />
			</section>
		</div>
	);
}

/** who this is, large, beside what he does; the year on github under both
    at the full measure */
function AboutArea({ year }: { year: YearGraphData | null }) {
	return (
		<section
			aria-labelledby="about-h"
			className="wrap cols home-section home-about a-about"
			data-area=""
			id="about"
		>
			<div className="home-tag draw">
				<span className="mark">about</span>
				<p className="note">new delhi, ist</p>
			</div>
			<h2 className="page-title" id="about-h">
				ekaksh janweja, stormej most places
			</h2>
			<div className="home-about-text">
				<p className="about-text">
					i work across product, mobile and ai: consumer apps, developer tools,
					and the odd thing that probably doesn't need to exist but was fun to
					build.
				</p>
				<p className="about-text">
					the{" "}
					<Link className="ln" href="/about">
						longer version
					</Link>{" "}
					is on its own page.
				</p>
			</div>
			<div className="home-about-year">
				<YearGraph data={year} />
			</div>
		</section>
	);
}

export function ClassicHome({ data }: { data: ClassicHomeData }) {
	return (
		<>
			<script
				// biome-ignore lint/security/noDangerouslySetInnerHtml: json-ld is serialised by jsonLd()
				dangerouslySetInnerHTML={{ __html: jsonLd(buildProfilePageSchema()) }}
				type="application/ld+json"
			/>
			<Hero contents={data.contents} />
			<WorkArea work={data.work} />
			<ProjectsArea features={data.features} />
			<BlogArea posts={data.posts} />
			<PublicationArea paper={data.paper} />
			<AboutArea year={data.year} />
		</>
	);
}
