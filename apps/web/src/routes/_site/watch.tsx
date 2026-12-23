import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Films } from "@/components/site/lists";
import { ProjectFilms, Reels } from "@/components/site/watch";
import { pageHead } from "@/lib/head";
import { PLAYABLE_REELS } from "@/lib/strip/profile";
import { listVideos, YOUTUBE_PLAYLIST } from "@/lib/videos";
import { listFilms, watchCount } from "@/lib/watch";

const loadWatch = createServerFn({ method: "GET" }).handler(() => ({
	count: watchCount(),
	films: listFilms(),
}));

function Watch() {
	const { count, films } = Route.useLoaderData();
	return (
		<div className="a-watch">
			<div className="screening">
				<div className="wrap screening-in">
					<header className="screening-head">
						<div className="home-tag draw">
							<span className="mark">watch</span>
							<p className="note">{count} in total</p>
						</div>
						<h1 className="page-title">videos</h1>
					</header>
					<section aria-labelledby="reels-h">
						<div className="watch-group-head">
							<h2 className="area-title" id="reels-h">
								reels
							</h2>
						</div>
						<Reels items={PLAYABLE_REELS} />
					</section>
				</div>
			</div>
			<section aria-labelledby="films-h" className="wrap watch-group">
				<div className="watch-group-head">
					<h2 className="area-title" id="films-h">
						films
					</h2>
				</div>
				<ProjectFilms items={films} />
			</section>
			<section aria-labelledby="sessions-h" className="wrap watch-group">
				<div className="watch-group-head">
					<h2 className="area-title" id="sessions-h">
						sessions
					</h2>
					<a
						className="ln"
						href={YOUTUBE_PLAYLIST}
						rel="noopener noreferrer"
						target="_blank"
					>
						playlist on youtube
					</a>
				</div>
				<Films items={listVideos()} />
			</section>
		</div>
	);
}

export const Route = createFileRoute("/_site/watch")({
	component: Watch,
	head: () =>
		pageHead({
			description: "reels, films and sessions",
			path: "/watch",
			title: "watch",
		}),
	loader: () => loadWatch(),
});
