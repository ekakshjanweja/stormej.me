import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { listProjects } from "@/lib/projects";
import { ProjectGrid } from "../_components/projects";
import { ArchivedProjects } from "./archived-projects";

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

	return (
		<div>
			<PageHead
				meta={`${active.length} live, ${archived.length} archived`}
				title="projects"
			>
				{description}
			</PageHead>
			<ProjectGrid projects={active} />
			<ArchivedProjects projects={archived} />
		</div>
	);
}
