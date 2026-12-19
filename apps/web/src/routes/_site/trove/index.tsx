import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Pieces } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { pageHead } from "@/lib/head";
import { listTrove } from "@/lib/trove";
import { TROVE_ENABLED } from "@/lib/trove-config";

const description = "flutter stuff i actually use. copy one file, ship.";

const loadTrove = createServerFn({ method: "GET" }).handler(() => listTrove());

function Trove() {
	const items = Route.useLoaderData();
	return (
		<>
			<PageHead
				area="trove"
				label="trove"
				lede={description}
				note="copy them, no package to install"
				title="flutter pieces, free to take"
			/>
			<PageSection area="trove">
				<Pieces items={items} />
			</PageSection>
		</>
	);
}

export const Route = createFileRoute("/_site/trove/")({
	component: Trove,
	head: () =>
		pageHead({
			description,
			image: "/og/trove.png",
			path: "/trove",
			title: "trove",
		}),
	loader: () => {
		if (!TROVE_ENABLED) {
			throw notFound();
		}
		return loadTrove();
	},
});
