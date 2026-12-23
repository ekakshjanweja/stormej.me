"use client";

import {
	type Ref,
	useCallback,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from "react";
import { type Reel, reelDate } from "@/lib/strip/profile";
import { gsap, reducedMotion } from "../lib/gsap";
import { giveSound, takeSound } from "../lib/sound";
import { SoundButton } from "./sound-button";

export interface ReelPlayerHandle {
	open: (index: number) => void;
}

/** something the player can show: a reel, or a project's film */
export type PlayableClip = Pick<
	Reel,
	"captions" | "cover" | "date" | "href" | "title"
> & {
	/** where href goes, in words, when it isn't instagram */
	link?: string;
	video: string;
	/** 16:9, not 9:16 */
	wide?: boolean;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/* a reel, big, with its sound. it opens because someone clicked, so the
   browser lets it play out loud straight away. arrows step through the
   rest; esc, the close button or a click outside ends it */
export function ReelPlayer({
	label = "reels from stormej.studio",
	reels,
	ref,
}: {
	label?: string;
	reels: PlayableClip[];
	ref: Ref<ReelPlayerHandle>;
}) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const [index, setIndex] = useState(0);
	const [audible, setAudible] = useState(true);
	const indexRef = useRef(0);
	const reel = reels[index];

	const play = useCallback(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}
		video.currentTime = 0;
		giveSound(video);
	}, []);

	useImperativeHandle(ref, () => ({
		open: (target) => {
			const dialog = dialogRef.current;
			if (!dialog) {
				return;
			}
			setIndex(target);
			/* the same reel again won't change state, so start it here */
			if (target === indexRef.current) {
				requestAnimationFrame(play);
			}
			if (!dialog.open) {
				dialog.showModal();
				if (!reducedMotion()) {
					gsap.fromTo(
						dialog.querySelector("[data-reel-frame]"),
						{ clipPath: "inset(30% 20% round 24px)", scale: 0.9 },
						{
							clipPath: "inset(0% 0% round 18px)",
							duration: 0.9,
							ease: "expo.out",
							scale: 1,
						}
					);
				}
			}
		},
	}));

	/* a new reel (or the first) starts from the top, out loud */
	useEffect(() => {
		indexRef.current = index;
		if (dialogRef.current?.open) {
			play();
		}
	}, [index, play]);

	const close = useCallback(() => {
		const video = videoRef.current;
		if (video) {
			video.pause();
			takeSound(video);
		}
		dialogRef.current?.close();
	}, []);

	const step = useCallback(
		(by: number) =>
			setIndex((current) => (current + by + reels.length) % reels.length),
		[reels.length]
	);
	const previous = useCallback(() => step(-1), [step]);
	const next = useCallback(() => step(1), [step]);

	const toggleSound = useCallback(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}
		if (video.muted) {
			giveSound(video);
		} else {
			takeSound(video);
		}
	}, []);

	useEffect(() => {
		const dialog = dialogRef.current;
		const video = videoRef.current;
		if (!(dialog && video)) {
			return;
		}
		const onClose = () => {
			video.pause();
			takeSound(video);
		};
		/* what's in the dialog fills it, so beside the picture is anywhere
		   that isn't the picture or the words about it */
		const onClick = (event: MouseEvent) => {
			const target = event.target as Element;
			if (!target.closest(".player-frame, .player-side")) {
				close();
			}
		};
		const onVolume = () => setAudible(!video.muted);
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "ArrowRight") {
				next();
			} else if (event.key === "ArrowLeft") {
				previous();
			}
		};
		dialog.addEventListener("keydown", onKey);
		dialog.addEventListener("close", onClose);
		dialog.addEventListener("click", onClick);
		video.addEventListener("volumechange", onVolume);
		return () => {
			dialog.removeEventListener("keydown", onKey);
			dialog.removeEventListener("close", onClose);
			dialog.removeEventListener("click", onClick);
			video.removeEventListener("volumechange", onVolume);
		};
	}, [close, next, previous]);

	return (
		<dialog aria-label={label} className="player" ref={dialogRef}>
			<div className="player-body">
				<div
					className="player-frame"
					data-reel-frame=""
					data-wide={reel?.wide ? "" : undefined}
				>
					<video
						aria-label={reel?.title}
						loop
						playsInline
						poster={reel?.cover}
						preload="none"
						ref={videoRef}
						src={reel?.video}
					>
						{/* a film has no captions of its own: its words are in the picture */}
						<track
							key={reel?.captions}
							kind="captions"
							label="english"
							src={reel?.captions}
							srcLang="en"
						/>
					</video>
				</div>
				<div className="player-side">
					<p className="player-count">
						{String(index + 1).padStart(2, "0")} /{" "}
						{String(reels.length).padStart(2, "0")}
					</p>
					<p className="player-title">{reel?.title}</p>
					<p className="player-date">
						{reel && ISO_DATE.test(reel.date)
							? reelDate(reel.date)
							: reel?.date}
					</p>
					<div className="player-toggles">
						<SoundButton
							audible={audible}
							onToggle={toggleSound}
							tone="paper"
						/>
					</div>
					<div className="player-steps">
						<button onClick={previous} type="button">
							← previous
						</button>
						<button onClick={next} type="button">
							next →
						</button>
					</div>
					{reel?.link ? (
						<a href={reel.href}>{reel.link}</a>
					) : (
						<a href={reel?.href} rel="noopener" target="_blank">
							on instagram ↗
						</a>
					)}
					<button className="player-close" onClick={close} type="button">
						close <kbd>esc</kbd>
					</button>
				</div>
			</div>
		</dialog>
	);
}
