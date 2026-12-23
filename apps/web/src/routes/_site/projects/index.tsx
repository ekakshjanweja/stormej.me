import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Features } from "@/components/home/features";
import { ProjectIndex } from "@/components/site/lists";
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
			<header className="wrap made-head a-projects">
				<div className="home-tag draw">
					<span className="mark">projects</span>
					<p className="note">
						{activeCount} live, {archived.length} archived
					</p>
				</div>
				<div className="made-line">
					<h1>things i made.</h1>{" "}
					<p>
						built and shipped on my own: apps, packages and the odd experiment.
						the three i'd show first, then the rest.
					</p>
				</div>
			</header>
			<section aria-labelledby="first-h" className="wrap a-projects">
				<h2 className="sr-only" id="first-h">
					the first three
				</h2>
				<Features items={features} />
			</section>
			<div className="wrap cols made-rest">
				{rest.length > 0 ? (
					<section aria-labelledby="also-h" className="made-also a-projects">
						<h2 className="note" id="also-h">
							also
						</h2>
						<ProjectIndex items={rest} />
					</section>
				) : null}
				{archived.length > 0 ? (
					<section aria-labelledby="old-h" className="made-old a-pencil">
						<h2 className="note" id="old-h">
							archived, older work
						</h2>
						<ProjectIndex items={archived} />
					</section>
				) : null}
			</div>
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
