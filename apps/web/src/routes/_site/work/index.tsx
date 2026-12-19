import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { WorkRows } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { pageHead } from "@/lib/head";
import { listWork } from "@/lib/work";

const description = "roles, case studies, and the apps i've built at startups";

const loadWork = createServerFn({ method: "GET" }).handler(() => listWork());

function WorkPage() {
	const items = Route.useLoaderData();
	const first = Math.min(...items.map((item) => item.startDate.getFullYear()));
	return (
		<>
			<PageHead
				area="work"
				label="work"
				lede="the teams i've built for. each one opens into what i did there."
				note={`${items.length} roles, ${first} to now`}
				title="from flutter intern to founding engineer"
			/>
			<PageSection area="work">
				<WorkRows items={items} />
			</PageSection>
		</>
	);
}

export const Route = createFileRoute("/_site/work/")({
	component: WorkPage,
	head: () =>
		pageHead({
			description,
			image: "/og/work.png",
			path: "/work",
			title: "work",
		}),
	loader: () => loadWork(),
});
