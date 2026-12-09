"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { playSfx } from "@/lib/sfx";
import { Draggable, gsap, reducedMotion } from "../_lib/gsap";
import { FINE_POINTER } from "../_lib/movable";
import { playingFlags } from "../_lib/playing";
import { useReel } from "../_lib/sound";
import { ProgressiveImage } from "./progressive-image";

const TRAIL_STEP = 30;
const TRAIL_MAX = 10;

/* a clip you can pick up, on the site's plate. pressing pulls the frame in
   and pushes the picture closer; dragging stamps fading stills of whatever
   frame is playing; letting go springs it back to size where it lands. it
   plays muted while it's on screen, and stays on its first frame with
   less motion asked for. only a mouse picks it up: on touch a drag is how
   the page scrolls */
export function DragPhoto({
	alt,
	caption,
	poster,
	ratio = 9 / 16,
	video,
}: {
	alt: string;
	caption: ReactNode;
	poster: string;
	/** the clip's width / height; the frame takes its shape */
	ratio?: number;
	video: string;
}) {
	const areaRef = useRef<HTMLDivElement>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const trailRef = useRef<HTMLDivElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	useReel(videoRef);

	useEffect(() => {
		const frame = frameRef.current;
		const trail = trailRef.current;
		const area = areaRef.current;
		const clip = videoRef.current;
		const inner = frame?.querySelector<HTMLElement>("[data-inner]");
		if (
			!(frame && trail && area && clip && inner) ||
			reducedMotion() ||
			!window.matchMedia(FINE_POINTER).matches
		) {
			return;
		}
		let lastX = 0;
		let lastY = 0;
		let layer = 1;

		/* a still of the current frame, so the trail moves with the clip */
		const stamp = (x: number, y: number) => {
			if (trail.childElementCount >= TRAIL_MAX) {
				trail.firstElementChild?.remove();
			}
			const still = document.createElement("canvas");
			still.width = frame.clientWidth;
			still.height = frame.clientHeight;
			const context = still.getContext("2d");
			if (context && clip.videoWidth > 0) {
				const scale = Math.max(
					still.width / clip.videoWidth,
					still.height / clip.videoHeight
				);
				const width = clip.videoWidth * scale;
				const height = clip.videoHeight * scale;
				context.drawImage(
					clip,
					(still.width - width) / 2,
					(still.height - height) / 2,
					width,
					height
				);
			}
			still.style.transform = `translate(${x}px, ${y}px) scale(0.8)`;
			still.style.zIndex = String(layer);
			trail.append(still);
			gsap.to(still, {
				delay: 0.1,
				duration: 0.3,
				ease: "power1.out",
				onComplete: () => still.remove(),
				opacity: 0,
			});
		};

		const [draggable] = Draggable.create(frame, {
			bounds: area.closest("section") ?? undefined,
			onDrag() {
				if (Math.hypot(this.x - lastX, this.y - lastY) > TRAIL_STEP) {
					stamp(lastX, lastY);
					playSfx("snap");
					lastX = this.x;
					lastY = this.y;
				}
			},
			onPress() {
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

	return (
		<figure
			className="drag s-hero-figure"
			data-hero-photo=""
			style={{ "--clip-ratio": ratio } as CSSProperties}
		>
			<div className="drag-area" ref={areaRef}>
				<span aria-hidden="true" className="drag-label">
					drag me
				</span>
				<div aria-hidden="true" className="drag-trail" ref={trailRef} />
				<div
					className="drag-frame plate"
					data-cursor="drag"
					data-cursor-label="drag me"
					data-frame=""
					ref={frameRef}
				>
					<div className="drag-inner" data-inner="">
						<ProgressiveImage
							alt=""
							draggable={false}
							fetchPriority="high"
							fill
							loading="eager"
							sizes="(min-width: 1200px) 22vw, 60vw"
							src={poster}
						/>
						<video
							aria-label={alt}
							{...playingFlags}
							loop
							muted
							playsInline
							preload="none"
							ref={videoRef}
							src={video}
						/>
					</div>
				</div>
			</div>
			<figcaption className="label s-hero-caption">{caption}</figcaption>
		</figure>
	);
}
