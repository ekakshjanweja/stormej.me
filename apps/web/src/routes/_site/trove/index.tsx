import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Pieces } from "@/components/site/lists";
import { pageHead } from "@/lib/head";
import { listTrove } from "@/lib/trove";
import { TROVE_ENABLED } from "@/lib/trove-config";

const description = "flutter stuff i actually use. copy one file, ship.";

const loadTrove = createServerFn({ method: "GET" }).handler(() => listTrove());

function Trove() {
	const items = Route.useLoaderData();
	return (
		<>
			<header className="wrap trove-head a-trove">
				<h1 className="page-title trove-title">flutter pieces, free to take</h1>
				<div className="trove-head-tag draw">
					<span className="mark">trove</span>
					<p className="note">copy them, no package to install</p>
				</div>
				<p className="post-lede">{description}</p>
			</header>
			<section aria-label="pieces" className="wrap trove-wall a-trove">
				<Pieces items={items} />
			</section>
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
