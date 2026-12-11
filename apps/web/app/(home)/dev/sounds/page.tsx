import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PageHead, PageSection } from "@/components/site/page-head";
import { SoundBoard } from "@/components/site/sound-board";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "sounds",
};

/** every sound and haptic the site makes, to audition side by side and
    say which to change. dev only, the same opt-in as /dev/states:
    production 404s unless SHOW_DEV_STATES=1, read per request */
export default async function SoundsPage() {
	await connection();
	if (
		process.env.NODE_ENV === "production" &&
		process.env.SHOW_DEV_STATES !== "1"
	) {
		notFound();
	}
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
