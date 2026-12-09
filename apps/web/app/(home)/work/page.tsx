import type { Metadata } from "next";
import { Wall } from "@/components/home/wall";
import { WorkRows } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { listWall } from "@/lib/wall";
import { listWork } from "@/lib/work";

const description = "roles, case studies, and the apps i've built at startups";

export const metadata: Metadata = {
	alternates: { canonical: "/work" },
	description,
	openGraph: {
		description,
		images: [
			{
				alt: "stormej — work",
				height: 630,
				url: "/og/work",
				width: 1200,
			},
		],
		title: "work | stormej",
		type: "website",
		url: "https://www.stormej.me/work",
	},
	title: "work",
	twitter: {
		description,
		images: ["/og/work"],
		title: "work | stormej",
	},
};

export default function WorkPage() {
	const items = listWork();
	const first = Math.min(...items.map((item) => item.startDate.getFullYear()));
	const wall = listWall("work");
	return (
		<>
			<PageHead
				area="work"
				label="work"
				lede="the teams i've built for, from internships to founding roles. each one opens into what i did there."
				note={`${items.length} roles, ${first} to now`}
				title="mostly mobile, from the first hire up"
			/>
			<PageSection area="work">
				<WorkRows items={items} />
			</PageSection>
			{wall.length > 0 ? (
				<PageSection area="work" label="the apps, as they look" wide>
					<Wall rows={wall} />
				</PageSection>
			) : null}
		</>
	);
}
