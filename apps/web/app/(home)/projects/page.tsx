import type { Metadata } from "next";
import { Features } from "@/components/home/features";
import { ProjectRows } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { listProjects } from "@/lib/projects";
import { FEATURED_SLUGS, listFeatures } from "@/lib/showcase";

const description = "side projects, experiments, and things i've shipped";

export const metadata: Metadata = {
	alternates: { canonical: "/projects" },
	description,
	openGraph: {
		description,
		images: [
			{
				alt: "stormej — projects",
				height: 630,
				url: "/og/projects",
				width: 1200,
			},
		],
		title: "projects | stormej",
		type: "website",
		url: "https://www.stormej.me/projects",
	},
	title: "projects",
	twitter: {
		description,
		images: ["/og/projects"],
		title: "projects | stormej",
	},
};

export default function Projects() {
	const projects = listProjects().filter((project) => !project.hidden);
	const active = projects.filter((project) => !project.archived);
	const archived = projects.filter((project) => project.archived);
	const features = listFeatures();
	const rest = active.filter((project) => !FEATURED_SLUGS.has(project.slug));
	return (
		<>
			<PageHead
				area="projects"
				label="projects"
				lede="built and shipped on my own: apps, packages and the odd experiment. the three i'd show first, then the rest."
				note={`${active.length} live, ${archived.length} archived`}
				title="things i made"
			/>
			<PageSection area="projects" wide>
				<Features items={features} />
			</PageSection>
			{rest.length > 0 ? (
				<PageSection area="projects" label="also">
					<ProjectRows items={rest} />
				</PageSection>
			) : null}
			{archived.length > 0 ? (
				<PageSection area="pencil" label="archived, older work">
					<ProjectRows items={archived} />
				</PageSection>
			) : null}
		</>
	);
}
