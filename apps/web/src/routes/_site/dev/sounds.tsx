import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { PageHead, PageSection } from "@/components/site/page-head";
import { SoundBoard } from "@/components/site/sound-board";

/* production 404s, unless a capture's own server opts in to show it with
   SHOW_DEV_STATES=1, read per request */
const devPagesShown = createServerFn({ method: "GET" }).handler(
	() => !import.meta.env.PROD || process.env.SHOW_DEV_STATES === "1"
);

/** every sound and haptic the site makes, to audition side by side and
    say which to change. dev only, the same opt-in as /dev/states:
    production 404s unless SHOW_DEV_STATES=1, read per request */
function SoundsPage() {
	return (
		<>
			<PageHead
				area="pencil"
				label="dev"
				lede="every sound the site makes and where it fires, the theme switch's candidates, and each haptic tick to feel on a phone. sounds play here even with the site's sound off."
				note="not linked, not indexed"
				title="sounds"
			/>
			<PageSection area="pencil">
				<SoundBoard />
			</PageSection>
		</>
	);
}

export const Route = createFileRoute("/_site/dev/sounds")({
	beforeLoad: async () => {
		if (!(await devPagesShown())) {
			throw notFound();
		}
	},
	component: SoundsPage,
	head: () => ({
		meta: [
			{ title: "sounds - ekaksh janweja" },
			{ content: "noindex, nofollow", name: "robots" },
		],
	}),
});
