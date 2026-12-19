import { createFileRoute } from "@tanstack/react-router";
import { Films } from "@/components/site/lists";
import { PageHead, PageSection } from "@/components/site/page-head";
import { pageHead } from "@/lib/head";
import { listVideos, YOUTUBE_PLAYLIST } from "@/lib/videos";

const description = "sessions, bootcamps, and flutter deep-dives";

function Watch() {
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

export const Route = createFileRoute("/_site/watch")({
	component: Watch,
	head: () =>
		pageHead({
			description,
			path: "/watch",
			title: "watch",
		}),
});
