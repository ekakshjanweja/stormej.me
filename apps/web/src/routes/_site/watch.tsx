import { createFileRoute } from "@tanstack/react-router";
import { FilmLead, Films } from "@/components/site/lists";
import { pageHead } from "@/lib/head";
import { listVideos, YOUTUBE_PLAYLIST } from "@/lib/videos";

const description = "sessions, bootcamps, and flutter deep-dives";

function Watch() {
	const videos = listVideos();
	const [first, ...rest] = videos;
	return (
		<div className="a-watch">
			<div className="screening">
				<div className="wrap screening-in">
					<header className="screening-head">
						<div className="home-tag draw">
							<span className="mark">watch</span>
							<p className="note">{videos.length} videos</p>
						</div>
						<h1 className="page-title">if you'd rather watch than read</h1>
						<p className="post-lede">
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
						</p>
					</header>
					{first ? <FilmLead film={first} /> : null}
				</div>
			</div>
			<section aria-label="more videos" className="wrap screening-rest">
				<Films items={rest} />
			</section>
		</div>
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
