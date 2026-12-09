import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { YearUnavailable } from "@/components/home/year-graph";
import { AreaSection } from "@/components/site/area-section";
import {
	Films,
	Paper,
	Pieces,
	PostRows,
	WorkRows,
} from "@/components/site/lists";
import { PageHead } from "@/components/site/page-head";
import { Skeleton } from "@/components/site/skeleton";
import { StatePage } from "@/components/site/state-page";
import { listPublications } from "@/lib/publication";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "states",
};

/** every empty, loading and error state the site can show, fed empty
    lists and a failed fetch, so they can be looked at side by side. dev
    only: production 404s unless SHOW_DEV_STATES=1 (the capture's server) */
export default async function StatesPage() {
	/* production 404s, unless a capture's own server opts in to show it. the
	   flag is read per request: prerendered at build, the build's env (no
	   flag) would bake the 404 in, whatever the server is started with */
	await connection();
	if (
		process.env.NODE_ENV === "production" &&
		process.env.SHOW_DEV_STATES !== "1"
	) {
		notFound();
	}
	const [paper] = listPublications();
	return (
		<>
			<PageHead
				area="pencil"
				label="dev"
				lede="each list with nothing in it, a page loading, a route that threw, and the live numbers when their source doesn't answer."
				note="not linked, not indexed"
				title="states"
			/>
			<AreaSection area="work" label="work" note="no roles" title="empty lists">
				<WorkRows items={[]} />
			</AreaSection>
			<AreaSection area="blog" label="blog" note="no posts">
				<PostRows items={[]} />
			</AreaSection>
			<AreaSection area="trove" label="trove" note="trove switched off">
				<Pieces items={[]} />
			</AreaSection>
			<AreaSection area="watch" label="watch" note="no videos">
				<Films items={[]} />
			</AreaSection>
			{paper ? (
				<AreaSection
					area="publication"
					label="publication"
					note="hugging face didn't answer"
				>
					<Paper headingLevel={3} paper={{ ...paper, downloads: undefined }} />
				</AreaSection>
			) : null}
			<AreaSection area="about" label="about" note="github didn't answer">
				<YearUnavailable />
			</AreaSection>
			<AreaSection area="pencil" label="loading" note="app/loading.tsx">
				<div className="state-frame">
					<Skeleton />
				</div>
			</AreaSection>
			<AreaSection area="pencil" label="error" note="app/error.tsx">
				<div className="state-frame">
					<StatePage
						actions={
							<>
								<span className="btn btn-solid">try again</span>
								<Link className="ln" href="/">
									the front page
								</Link>
							</>
						}
						code="500"
						label="error"
						lede="something broke while this page was being put together. trying again usually fixes it; if it doesn't, the rest of the site still works."
						title="this page didn't load"
					/>
				</div>
			</AreaSection>
		</>
	);
}
