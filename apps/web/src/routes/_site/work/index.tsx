import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { WorkTimeline } from "@/components/site/work-timeline";
import { pageHead } from "@/lib/head";
import { listWork } from "@/lib/work";

const description = "roles, case studies, and the apps i've built at startups";

const loadWork = createServerFn({ method: "GET" }).handler(() => ({
	items: listWork(),
	now: new Date(),
}));

function WorkPage() {
	const { items, now } = Route.useLoaderData();
	const first = Math.min(
		...items.map((item) => item.startDate.getUTCFullYear())
	);
	return (
		<>
			<header className="wrap cols work-head a-work">
				<h1 className="page-title work-title">
					<span className="hl">where i've worked</span>
				</h1>
				<p className="post-lede">
					{items.length} roles, {first} to now. each one opens into what i did
					there.
				</p>
			</header>
			<WorkTimeline items={items} now={now} />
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
