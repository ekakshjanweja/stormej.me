import type { Metadata } from "next";
import { Films } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { listVideos, YOUTUBE_PLAYLIST } from "@/lib/videos";

const description = "sessions, bootcamps, and flutter deep-dives";

export const metadata: Metadata = {
	alternates: { canonical: "/watch" },
	description,
	openGraph: {
		description,
		title: "watch | stormej",
		type: "website",
		url: "https://www.stormej.me/watch",
	},
	title: "watch",
	twitter: {
		description,
		title: "watch | stormej",
	},
};

export default function Watch() {
	const videos = listVideos();
	return (
		<>
			<PageHead
				area="watch"
				label="watch"
				lede={
					<>
						{description}. the whole{" "}
						<a
							className="ln"
							href={YOUTUBE_PLAYLIST}
							rel="noopener noreferrer"
							target="_blank"
						>
							playlist is on youtube
						</a>
						.
					</>
				}
				note={`${videos.length} videos`}
				title="if you'd rather watch than read"
			/>
			<PageSection area="watch" wide>
				<Films items={videos} />
			</PageSection>
		</>
	);
}
