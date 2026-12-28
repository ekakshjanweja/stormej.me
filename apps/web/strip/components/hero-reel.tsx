"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PLAYABLE_REELS } from "@/lib/strip/profile";
import { playSfx } from "@/lib/strip/sfx";
import { Draggable, gsap, reducedMotion } from "../lib/gsap";
import { FINE_POINTER } from "../lib/movable";
import { playingFlags } from "../lib/playing";
import { PageLink } from "./page-link";
import { ProgressiveImage } from "./progressive-image";
import { ReelPlayer, type ReelPlayerHandle } from "./reel-player";

/* one reel at a time, standing as it was shot (9:16), playing silently
   beside the name. prev and next step through the rest; a click on the
   reel opens the player with its sound. it never moves on its own.

   with a mouse it can be picked up, as on stormej.me's strip: pressing
   pulls the frame in and pushes the picture closer, and dragging stamps
   fading stills of whatever frame is playing. it stays where it's dropped.
   on touch a drag is how the page scrolls, so there it just plays.

   each visit leads with a different one: picked after mount (the server
   renders the first, so nothing mismatches or moves), never the same as
   the last visit's lead (sessionStorage), the first one under reduced
   motion or without storage, and pinned with ?lead=N for tests and
   captures */

const COUNT = PLAYABLE_REELS.length;
const LEAD_KEY = "strip:lead";
const TRAIL_STEP = 30;
const TRAIL_MAX = 10;

function pickLead(): number {
	const pinned = Number.parseInt(
		new URLSearchParams(window.location.search).get("lead") ?? "",
		10
	);
	if (Number.isInteger(pinned) && pinned >= 0 && pinned < COUNT) {
		return pinned;
	}
	if (reducedMotion()) {
		return 0;
	}
	try {
		const last = Number.parseInt(sessionStorage.getItem(LEAD_KEY) ?? "", 10);
		let next = Math.floor(Math.random() * COUNT);
		if (next === last) {
			next = (next + 1) % COUNT;
		}
		sessionStorage.setItem(LEAD_KEY, String(next));
		return next;
	} catch {
		return 0;
	}
}

const two = (value: number) => String(value).padStart(2, "0");

export function HeroReel() {
	const rootRef = useRef<HTMLDivElement>(null);
	const areaRef = useRef<HTMLDivElement>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const innerRef = useRef<HTMLDivElement>(null);
	const trailRef = useRef<HTMLDivElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const playerRef = useRef<ReelPlayerHandle>(null);
	/* a drag ends in a click on the reel; that one doesn't open the player */
	const draggedRef = useRef(false);
	const [index, setIndex] = useState(0);
	const [inView, setInView] = useState(false);
	const [still, setStill] = useState(true);
	const reel = PLAYABLE_REELS[index] ?? PLAYABLE_REELS[0];

	useEffect(() => {
		setIndex(pickLead());
		setStill(reducedMotion());
		const root = rootRef.current;
		if (!root) {
			return;
		}
		const observer = new IntersectionObserver(([entry]) =>
			setInView(Boolean(entry?.isIntersecting))
		);
		observer.observe(root);
		return () => observer.disconnect();
	}, []);

	/* plays only while it's on screen, and never with less motion asked for */
	useEffect(() => {
		const video = videoRef.current;
		if (!video) {
			return;
		}
		if (inView && !still) {
			video.play().catch(() => undefined);
		} else {
			video.pause();
		}
	}, [inView, still, index]);

	/* picking it up: a mouse only, and never with less motion asked for */
	useEffect(() => {
		const frame = frameRef.current;
		const inner = innerRef.current;
		const trail = trailRef.current;
		const area = areaRef.current;
		if (
			!(frame && inner && trail && area) ||
			reducedMotion() ||
			!window.matchMedia(FINE_POINTER).matches
		) {
			return;
		}
		let lastX = 0;
		let lastY = 0;
		let layer = 1;

		/* a still of the frame playing now, so the trail moves with the reel */
		const stamp = (x: number, y: number) => {
			if (trail.childElementCount >= TRAIL_MAX) {
				trail.firstElementChild?.remove();
			}
			const video = videoRef.current;
			const shot = document.createElement("canvas");
			shot.width = frame.clientWidth;
			shot.height = frame.clientHeight;
			const context = shot.getContext("2d");
			if (context && video && video.videoWidth > 0) {
				const scale = Math.max(
					shot.width / video.videoWidth,
					shot.height / video.videoHeight
				);
				const width = video.videoWidth * scale;
				const height = video.videoHeight * scale;
				context.drawImage(
					video,
					(shot.width - width) / 2,
					(shot.height - height) / 2,
					width,
					height
				);
			}
			shot.style.transform = `translate(${x}px, ${y}px) scale(0.8)`;
			shot.style.zIndex = String(layer);
			trail.append(shot);
			gsap.to(shot, {
				delay: 0.1,
				duration: 0.3,
				ease: "power1.out",
				onComplete: () => shot.remove(),
				opacity: 0,
			});
		};

		const [draggable] = Draggable.create(frame, {
			bounds: area.closest("section") ?? undefined,
			dragClickables: true,
			onDrag() {
				if (Math.hypot(this.x - lastX, this.y - lastY) > TRAIL_STEP) {
					stamp(lastX, lastY);
					playSfx("snap");
					lastX = this.x;
					lastY = this.y;
				}
			},
			onDragStart() {
				draggedRef.current = true;
			},
			onPress() {
				draggedRef.current = false;
				playSfx("pickup");
				lastX = this.x;
				lastY = this.y;
				layer += 1;
				frame.style.zIndex = String(layer + TRAIL_MAX);
				gsap.to(frame, { duration: 0.4, ease: "power3.out", scale: 0.8 });
				gsap.to(inner, { duration: 0.4, ease: "power3.out", scale: 1.5 });
			},
			onRelease() {
				playSfx("drop");
				gsap.to(frame, { duration: 0.6, ease: "power3.out", scale: 1 });
				gsap.to(inner, { duration: 0.6, ease: "power3.out", scale: 1 });
			},
			type: "x,y",
			zIndexBoost: false,
		});
		return () => {
			draggable?.kill();
		};
	}, []);

	const step = useCallback((by: number) => {
		setIndex((current) => (current + by + COUNT) % COUNT);
	}, []);
	const previous = useCallback(() => step(-1), [step]);
	const next = useCallback(() => step(1), [step]);
	const open = useCallback(() => {
		if (draggedRef.current) {
			draggedRef.current = false;
			return;
		}
		playerRef.current?.open(index);
	}, [index]);

	if (!reel) {
		return null;
	}

	return (
		<>
			<div className="hr" ref={rootRef}>
				<div className="drag-area" ref={areaRef}>
					<span aria-hidden="true" className="drag-label">
						dr<em>a</em>g me
					</span>
					<div aria-hidden="true" className="drag-trail" ref={trailRef} />
					<div className="drag-frame" ref={frameRef}>
						<button
							aria-label={`play "${reel.title}" with sound`}
							className="hr-face"
							onClick={open}
							type="button"
						>
							<div className="drag-inner" ref={innerRef}>
								<ProgressiveImage
									alt=""
									draggable={false}
									fill
									key={reel.cover}
									sizes="240px"
									src={reel.cover}
								/>
								<video
									aria-hidden="true"
									{...playingFlags}
									key={reel.video}
									loop
									muted
									playsInline
									preload="none"
									ref={videoRef}
									src={reel.video}
									tabIndex={-1}
								/>
							</div>
						</button>
					</div>
				</div>
				<p aria-live="polite" className="hr-caption">
					<span className="hr-count">
						{two(index + 1)} / {two(COUNT)}
					</span>
					<span className="hr-title">{reel.title}</span>
				</p>
				<div className="hr-controls">
					<button aria-label="previous reel" onClick={previous} type="button">
						← prev
					</button>
					<button aria-label="next reel" onClick={next} type="button">
						next →
					</button>
					{/* touch has no pointer to click with: css shows its own word */}
					<span aria-hidden="true" className="hr-hint">
						<span className="hr-hint-mouse">click for sound</span>
						<span className="hr-hint-touch">tap for sound</span>
					</span>
					<PageLink className="ln a-watch" href="/watch" label="watch">
						all videos
					</PageLink>
				</div>
			</div>
			<ReelPlayer reels={PLAYABLE_REELS} ref={playerRef} />
		</>
	);
}
