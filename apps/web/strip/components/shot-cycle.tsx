"use client";

import {
	type AnimationEvent,
	type CSSProperties,
	type FocusEvent,
	type MouseEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { ProgressiveImage } from "./progressive-image";

const EVERY_MS = 4000;
const SIZES = "(min-width: 1200px) 24vh, 50vw";

/** a screen in each theme; the same file twice when it has only one */
export interface Screen {
	dark: string;
	light: string;
}

/* a press with a mouse leaves the focus where it was: kept here, the next
   key pressed, for scrolling or anything else, would draw a ring round it */
const keepFocus = (event: MouseEvent) => event.preventDefault();

/** every screen, laid over one another, the shown one up */
function Screens({
	ready,
	screens,
	shown,
}: {
	/** near enough to be seen: the one after the shown one loads too */
	ready: boolean;
	screens: Screen[];
	shown: number;
}) {
	return screens.map(({ dark, light }, index) => {
		const loadFull =
			index === shown || (ready && index === (shown + 1) % screens.length);
		const themed = dark !== light;
		return (
			<span
				aria-hidden="true"
				className="cycle-screen"
				data-shown={index === shown ? "" : undefined}
				key={light}
			>
				<span className={themed ? "cycle-light" : "cycle-both"}>
					<ProgressiveImage
						alt=""
						fill
						loadFull={loadFull}
						sizes={SIZES}
						src={light}
					/>
				</span>
				{themed ? (
					<span className="cycle-dark">
						<ProgressiveImage
							alt=""
							fill
							loadFull={loadFull}
							sizes={SIZES}
							src={dark}
						/>
					</span>
				) : null}
			</span>
		);
	});
}

/* several screens in the space of one: they take turns, each rising
   softly into place as the last fades. the lit dot fills while a screen
   is up and the next one comes when it's full, so it waits while it's off
   screen, while it's pointed at or focused, and for good with reduced
   motion. a click on the phone moves it on; a dot goes straight there */
export function ShotCycle({
	alt,
	screens,
}: {
	alt: string;
	screens: Screen[];
}) {
	const frameRef = useRef<HTMLButtonElement>(null);
	const [shown, setShown] = useState(0);
	const [visible, setVisible] = useState(false);
	const [held, setHeld] = useState(false);

	const next = useCallback(
		() => setShown((current) => (current + 1) % screens.length),
		[screens.length]
	);

	const hold = useCallback(() => setHeld(true), []);
	const release = useCallback(() => setHeld(false), []);
	/* a keyboard stop holds it; a click's focus doesn't */
	const holdFocus = useCallback((event: FocusEvent<HTMLButtonElement>) => {
		if (event.currentTarget.matches(":focus-visible")) {
			setHeld(true);
		}
	}, []);

	const pick = useCallback((event: MouseEvent<HTMLButtonElement>) => {
		setShown(Number(event.currentTarget.dataset.index));
	}, []);

	const onFilled = useCallback(
		(event: AnimationEvent) => {
			if (event.animationName === "cycle-fill") {
				next();
			}
		},
		[next]
	);

	useEffect(() => {
		const frame = frameRef.current;
		if (!frame) {
			return;
		}
		const observer = new IntersectionObserver(([entry]) =>
			setVisible(Boolean(entry?.isIntersecting))
		);
		observer.observe(frame);
		return () => observer.disconnect();
	}, []);

	return (
		<>
			<button
				aria-label={`${alt}: screen ${shown + 1} of ${screens.length}, show the next`}
				className="cycle"
				onBlur={release}
				onClick={next}
				onFocus={holdFocus}
				onMouseDown={keepFocus}
				onMouseEnter={hold}
				onMouseLeave={release}
				ref={frameRef}
				type="button"
			>
				<Screens ready={visible} screens={screens} shown={shown} />
			</button>
			{/* the one that comes next, standing beside it where there's room
			    (sideways, area.css) */}
			{screens.length > 1 ? (
				<span aria-hidden="true" className="cycle cycle-next">
					<Screens
						ready={visible}
						screens={screens}
						shown={(shown + 1) % screens.length}
					/>
				</span>
			) : null}
			{screens.length > 1 ? (
				<span
					className="cycle-dots"
					data-running={visible && !held ? "" : undefined}
					style={{ "--cycle-ms": `${EVERY_MS}ms` } as CSSProperties}
				>
					{screens.map(({ light }, index) => (
						<button
							aria-current={index === shown ? "true" : undefined}
							aria-label={`screen ${index + 1}`}
							className="cycle-dot"
							data-index={index}
							key={light}
							onAnimationEnd={onFilled}
							onBlur={release}
							onClick={pick}
							onFocus={holdFocus}
							onMouseDown={keepFocus}
							type="button"
						>
							<span />
						</button>
					))}
				</span>
			) : null}
		</>
	);
}
