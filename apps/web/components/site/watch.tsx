"use client";

import { type MouseEvent, useCallback, useMemo, useRef } from "react";
import { Image } from "@/components/site/image";
import { Link } from "@/components/site/link";
import { type Reel, reelCode, reelDate } from "@/lib/strip/profile";
import type { Film } from "@/lib/watch";
import {
	type PlayableClip,
	ReelPlayer,
	type ReelPlayerHandle,
} from "@/strip/components/reel-player";
import { Empty } from "./empty";
import { Plate } from "./plate";

/* the clips that play in the page. only covers load; a press opens the
   player strip has (reel-player.tsx), out loud, and closing it gives the
   focus back to the cover that was pressed */

/** the player for one list, and the press that opens it at a cover */
function usePlayer() {
	const ref = useRef<ReelPlayerHandle>(null);
	const onPlay = useCallback((event: MouseEvent<HTMLButtonElement>) => {
		ref.current?.open(Number(event.currentTarget.dataset.index));
	}, []);
	return { onPlay, ref };
}

export function Reels({ items }: { items: (Reel & { video: string })[] }) {
	const { onPlay, ref } = usePlayer();
	if (items.length === 0) {
		return <Empty area="watch" line="no reels up yet." />;
	}
	return (
		<>
			<ul className="watch-reels">
				{items.map((reel, index) => (
					<li id={`reel-${reelCode(reel)}`} key={reel.video}>
						<button
							className="watch-reel"
							data-index={index}
							onClick={onPlay}
							type="button"
						>
							<Plate aspect={9 / 16}>
								<Image
									alt=""
									height={1280}
									loading="lazy"
									sizes="(max-width: 640px) 42vw, (max-width: 1100px) 23vw, 140px"
									src={reel.cover}
									width={720}
								/>
							</Plate>
							<span className="sr-only">play </span>
							<span className="watch-name">{reel.title}</span>
							<span className="film-run">{reelDate(reel.date)}</span>
						</button>
					</li>
				))}
			</ul>
			<ReelPlayer reels={items} ref={ref} />
		</>
	);
}

export function ProjectFilms({ items }: { items: Film[] }) {
	const { onPlay, ref } = usePlayer();
	const clips = useMemo(
		(): PlayableClip[] =>
			items.map(({ cover, href, seconds, title, video }) => ({
				cover,
				date: `${seconds} s`,
				href,
				link: "the project →",
				title,
				video,
				wide: true,
			})),
		[items]
	);
	if (items.length === 0) {
		return <Empty area="watch" line="no films up yet." />;
	}
	return (
		<>
			<ul className="watch-films">
				{items.map((film, index) => (
					<li id={`film-${film.slug}`} key={film.slug}>
						<button
							aria-label={`play ${film.title}'s film`}
							className="watch-film"
							data-index={index}
							onClick={onPlay}
							type="button"
						>
							<Plate>
								<Image
									alt=""
									height={1080}
									loading="lazy"
									sizes="(max-width: 640px) 100vw, 50vw"
									src={film.cover}
									width={1920}
								/>
							</Plate>
						</button>
						<p className="watch-film-text">
							<Link className="ln watch-film-name" href={film.href}>
								{film.title}
							</Link>
							<span className="film-run">{film.seconds} s</span>
						</p>
					</li>
				))}
			</ul>
			<ReelPlayer label="films" reels={clips} ref={ref} />
		</>
	);
}
