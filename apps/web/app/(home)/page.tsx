import type { Metadata } from "next";
import Link from "next/link";
import { Features } from "@/components/home/features";
import { YearGraph } from "@/components/home/year-graph";
import { AreaSection } from "@/components/site/area-section";
import { Clock } from "@/components/site/clock";
import { Paper, PostRows, WorkRows } from "@/components/site/lists";
import { TrackedLink } from "@/components/site/tracked-link";
import { listBlogs } from "@/lib/blog";
import { cal, resume } from "@/lib/constants/links";
import { homeContents, padCount } from "@/lib/home";
import { listPublications, withHuggingFaceDownloads } from "@/lib/publication";
import { buildProfilePageSchema, jsonLd, SITE_TAGLINE } from "@/lib/schema";
import { listFeatures } from "@/lib/showcase";
import { listWork, listWorkForHome } from "@/lib/work";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
	openGraph: {
		images: [
			{
				alt: `ekaksh janweja, ${SITE_TAGLINE}`,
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
	"founding engineer building products from idea to production.";
const LEDE =
	"i work across product and engineering, turning messy ideas into fast, polished software that people actually use.";

const HOME_POSTS = 4;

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

function WorkArea() {
	const all = listWork();
	const first = Math.min(...all.map((item) => item.startDate.getFullYear()));
	return (
		<AreaSection
			area="work"
			id="work"
			label="work"
			note={`${all.length} roles, ${first} to now`}
			title="from flutter intern to founding engineer"
		>
			<WorkRows items={listWorkForHome()} />
			<p className="area-more">
				<Link className="ln" href="/work">
					all {all.length} roles
				</Link>
			</p>
		</AreaSection>
	);
}

function ProjectsArea() {
	const features = listFeatures();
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

function BlogArea() {
	return (
		<AreaSection
			area="blog"
			id="blog"
			label="blog"
			note="what broke, and what fixed it"
		>
			<PostRows items={listBlogs().slice(0, HOME_POSTS)} />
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
				<Paper paper={paper} />
			</AreaSection>
		</div>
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
				the{" "}
				<Link className="ln" href="/about">
					longer version
				</Link>{" "}
				is on its own page.
			</p>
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
			<Hero />
			<WorkArea />
			<ProjectsArea />
			<BlogArea />
			<PublicationArea />
			<AboutArea />
		</>
	);
}
