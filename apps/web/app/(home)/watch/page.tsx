import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { listVideos, YOUTUBE_PLAYLIST } from "@/lib/videos";
import { VideoListItem } from "../_components/video-list-item";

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
		<div className="sj-column">
			<PageHead
				meta={
					<Link
						className="sj-quiet"
						href={YOUTUBE_PLAYLIST}
						rel="noopener noreferrer"
						target="_blank"
					>
						the whole playlist
					</Link>
				}
				title="watch"
			>
				{description}
			</PageHead>
			<ul className="flex flex-col gap-5">
				{videos.map((video) => (
					<li key={video.id}>
						<VideoListItem video={video} />
					</li>
				))}
			</ul>
		</div>
	);
}
