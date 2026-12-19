import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Features } from "@/components/home/features";
import { ProjectRows } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { pageHead } from "@/lib/head";
import { listProjects } from "@/lib/projects";
import { FEATURED_SLUGS, listFeatures } from "@/lib/showcase";

const description = "side projects, experiments, and things i've shipped";

const loadProjects = createServerFn({ method: "GET" }).handler(() => {
	const projects = listProjects().filter((project) => !project.hidden);
	const active = projects.filter((project) => !project.archived);
	return {
		activeCount: active.length,
		archived: projects.filter((project) => project.archived),
		features: listFeatures(),
		rest: active.filter((project) => !FEATURED_SLUGS.has(project.slug)),
	};
});

function Projects() {
	const { activeCount, archived, features, rest } = Route.useLoaderData();
	return (
		<>
			<PageHead
				area="projects"
				label="projects"
				lede="built and shipped on my own: apps, packages and the odd experiment. the three i'd show first, then the rest."
				note={`${activeCount} live, ${archived.length} archived`}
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

export const Route = createFileRoute("/_site/projects/")({
	component: Projects,
	head: () =>
		pageHead({
			description,
			image: "/og/projects.png",
			path: "/projects",
			title: "projects",
		}),
	loader: () => loadProjects(),
});
