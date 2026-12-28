import { Features } from "@/components/home/features";
import { YearGraph, type YearGraphData } from "@/components/home/year-graph";
import { Clock } from "@/components/site/clock";
import { Link } from "@/components/site/link";
import {
	Paper,
	PostRows,
	RoleScreens,
	WorkRows,
} from "@/components/site/lists";
import { Plate, PlateImage } from "@/components/site/plate";
import { TeamMark } from "@/components/site/team-mark";
import { TrackedLink } from "@/components/site/tracked-link";
import type { BlogListItem } from "@/lib/blog";
import { cal, resume } from "@/lib/constants/links";
import type { PublicationListItem } from "@/lib/publication";
import { buildProfilePageSchema, jsonLd } from "@/lib/schema";
import type { Feature } from "@/lib/showcase";
import type { WorkListItem } from "@/lib/work";
import { shortWorkName, workYears } from "@/lib/work-format";
import { workScreens } from "@/lib/work-screens";

export interface ClassicHomeData {
	features: Feature[];
	paper: PublicationListItem | null;
	posts: BlogListItem[];
	work: { count: number; rows: WorkListItem[] };
	year: YearGraphData | null;
}

const PHONE = 1170 / 2532;
const STATEMENT =
	"founding engineer building products from idea to production.";
const LEDE =
	"i work across product and engineering, turning messy ideas into fast, polished software that people actually use.";

function Hero() {
	return (
		<section aria-labelledby="statement" className="wrap cols hero">
			<h1 className="statement" id="statement">
				{STATEMENT}
			</h1>
			<div className="hero-copy">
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
			</dl>
		</section>
	);
}

/** the apps the roll below is about, in its order, on one mat cut by its
    foot. the roll names them, so the mat doesn't. a team with no screens
    adds none */
function Shipped({ rows }: { rows: WorkListItem[] }) {
	const teams = rows.filter((item) => workScreens(item.slug).length > 0);
	if (teams.length === 0) {
		return null;
	}
	return (
		<ul aria-label="screens from these apps" className="shipped">
			{teams.map((item) => (
				<li key={item.slug}>
					{workScreens(item.slug).map((screen) => (
						<Plate aspect={PHONE} key={screen.caption}>
							<PlateImage
								alt={screen.alt}
								sizes="(max-width: 900px) 30vw, 180px"
								src={screen.src}
							/>
						</Plate>
					))}
				</li>
			))}
		</ul>
	);
}

/** the teams as a roll across the page, under a line as large as they are:
    each one's mark and name, what it was beside it, its app's screens on
    hover */
function WorkArea({ work }: { work: ClassicHomeData["work"] }) {
	return (
		<section
			aria-labelledby="work-h"
			className="wrap home-section a-work"
			id="work"
		>
			<header className="home-lead">
				<h2 className="page-title" id="work-h">
					<span className="hl">where i've worked</span>
				</h2>
			</header>
			<Shipped rows={work.rows} />
			{work.rows.length === 0 ? (
				<WorkRows items={[]} />
			) : (
				<ol className="roll">
					{work.rows.map((item) => (
						<li key={item.slug}>
							<Link className="roll-row" href={item.url}>
								<span className="roll-name">
									<TeamMark logo={item.logo} />
									<span className="ln">{shortWorkName(item.title)}</span>
								</span>
								<span className="roll-meta">
									<span>{item.role}</span>
									<span className="label">
										{workYears(item.startDate, item.endDate)}
									</span>
								</span>
								<RoleScreens slug={item.slug} />
							</Link>
						</li>
					))}
				</ol>
			)}
			<p className="roll-more">
				<Link className="ln" href="/work">
					all {work.count} roles
				</Link>
			</p>
		</section>
	);
}

/** three pictures with the least said over them: everything on one line */
function ProjectsArea({ features }: { features: Feature[] }) {
	return (
		<section
			aria-labelledby="projects-h"
			className="wrap home-section home-shelf a-projects"
			id="projects"
		>
			<header className="shelf-head draw">
				<h2 className="area-title" id="projects-h">
					<span className="hl">projects</span>
				</h2>
				<Link className="ln" href="/projects">
					every project
				</Link>
			</header>
			<Features compact items={features} />
		</section>
	);
}

/** the posts, every one the same, with their heading standing beside them */
function BlogArea({ posts }: { posts: BlogListItem[] }) {
	return (
		<section
			aria-labelledby="blog-h"
			className="wrap cols home-section home-blog a-blog"
			id="blog"
		>
			<header className="home-blog-head draw">
				<h2 className="page-title" id="blog-h">
					<span className="hl">writing</span>
				</h2>
				<p className="note">what broke, and what fixed it</p>
				<Link className="ln" href="/blog">
					every post
				</Link>
			</header>
			<div className="home-blog-posts">
				<PostRows items={posts} />
			</div>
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
				aria-labelledby="publication-h"
				className="wrap home-section home-paper a-publication"
				id="publication"
			>
				<div className="home-tag draw">
					<h2 className="area-title" id="publication-h">
						<span className="hl">publication</span>
					</h2>
					<p className="note">
						{[paper.venue, paper.year].filter(Boolean).join(", ").toLowerCase()}
					</p>
				</div>
				<Paper headingLevel={3} paper={paper} />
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
			id="about"
		>
			<h2 className="page-title" id="about-h">
				<span className="hl">ekaksh janweja</span>
				<br />
				stormej most places
			</h2>
			<div className="home-about-text">
				<p className="about-text">
					mostly mobile and ai: consumer apps, developer tools, and the odd
					thing that probably doesn't need to exist but was fun to build.
				</p>
				<p className="about-text">
					the{" "}
					<Link className="ln" href="/about">
						longer version
					</Link>{" "}
					is on its own page, and so are the{" "}
					<Link className="ln" href="/watch">
						videos
					</Link>
					.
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
			<Hero />
			<WorkArea work={data.work} />
			<ProjectsArea features={data.features} />
			<BlogArea posts={data.posts} />
			<PublicationArea paper={data.paper} />
			<AboutArea year={data.year} />
		</>
	);
}
