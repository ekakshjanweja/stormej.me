import type { Metadata } from "next";
import Link from "next/link";
import { Features } from "@/components/home/features";
import { YearGraph } from "@/components/home/year-graph";
import { AreaSection } from "@/components/site/area-section";
import { Clock } from "@/components/site/clock";
import { CopyEmail } from "@/components/site/copy-email";
import { Paper, PostRows, WorkRows } from "@/components/site/lists";
import { TrackedLink } from "@/components/site/tracked-link";
import { listBlogs } from "@/lib/blog";
import { askClaude, cal, email, resume } from "@/lib/constants/links";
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

const HOME_POSTS = 4;

/* the statement, what i'm doing now in a line of facts, and every way to
   reach me in one sentence. the header and the page-edge tabs already
   index the site, so the hero carries no contents of its own */
function Hero() {
	return (
		<section aria-labelledby="statement" className="wrap cols hero">
			<div className="hero-copy">
				<h1 className="statement" id="statement">
					{STATEMENT}
				</h1>
				<p className="lede">
					i'm the founding engineer at{" "}
					<Link className="ln a-work" href="/work/bullzeye">
						bullzeye
					</Link>
					, where an iphone's lidar reads a putting green and draws the line. on
					the side i make things like{" "}
					<Link className="ln a-projects" href="/projects/umber">
						umber
					</Link>
					, which turns your clips into a reel in your voice.
				</p>
				<p className="reach a-about">
					write to <CopyEmail address={email} />,{" "}
					<TrackedLink
						className="ln"
						event="cta_clicked"
						href={cal}
						properties={{ location: "hero", target: "cal" }}
					>
						book a call
					</TrackedLink>{" "}
					or{" "}
					<TrackedLink
						className="ln"
						event="cta_clicked"
						href={askClaude}
						properties={{ location: "hero", target: "claude" }}
					>
						ask claude about me
					</TrackedLink>
					. there's a{" "}
					<TrackedLink
						className="ln"
						event="cta_clicked"
						href={resume}
						properties={{ location: "hero", target: "resume" }}
					>
						resume
					</TrackedLink>{" "}
					too.
				</p>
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
