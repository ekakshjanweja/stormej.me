"use client";

import {
	type CSSProperties,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { gsap, reducedMotion, useEntrance } from "../_lib/gsap";
import { PAGES } from "../_lib/pages";
import { LiquidButton } from "./liquid-button";

/* a misprint: the 404 laid down in four of stormej.me's inks (three
   markers and the black) that didn't land on top of each other. the
   pointer pushes the plates further out; a button lines them back up.
   offsets are in em, so they scale with the type */
const PLATES = [
	{ color: "var(--ink-blog)", depth: 1, name: "blog", x: -0.05, y: 0.03 },
	{
		color: "var(--ink-projects)",
		depth: 0.7,
		name: "projects",
		x: 0.04,
		y: -0.025,
	},
	{ color: "var(--ink-work)", depth: 0.45, name: "work", x: 0.02, y: 0.045 },
	{ color: "var(--ink)", depth: 0, name: "ink", x: 0, y: 0 },
] as const;

/* how far the pointer can push a plate, in px at depth 1 */
const PUSH = 10;

const entrance = () => {
	gsap
		.timeline({ defaults: { ease: "power3.out" } })
		.from("[data-plate]", {
			autoAlpha: 0,
			duration: 0.9,
			scale: 1.08,
			stagger: 0.08,
		})
		.from(
			"[data-lost-rise]",
			{ autoAlpha: 0, duration: 0.8, stagger: 0.1, y: 24 },
			0.45
		);
};

export function Lost() {
	const rootRef = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const [registered, setRegistered] = useState(false);
	const registeredRef = useRef(false);
	useEntrance(rootRef, entrance);

	const toggle = useCallback(() => {
		setRegistered((value) => !value);
	}, []);

	/* the pointer leans on the plates, each by its own depth */
	useEffect(() => {
		registeredRef.current = registered;
		const stage = stageRef.current;
		if (!stage) {
			return;
		}
		const plates = [...stage.querySelectorAll<HTMLElement>("[data-plate]")];
		if (registered) {
			gsap.to(plates, { duration: 0.6, ease: "power3.out", x: 0, y: 0 });
			return;
		}
		const fine = window.matchMedia("(pointer: fine)").matches;
		if (!fine || reducedMotion()) {
			return;
		}
		const movers = plates.map((plate) => ({
			depth: Number(plate.dataset.depth ?? 0),
			x: gsap.quickTo(plate, "x", { duration: 0.8, ease: "power3.out" }),
			y: gsap.quickTo(plate, "y", { duration: 0.8, ease: "power3.out" }),
		}));
		const onMove = (event: PointerEvent) => {
			const dx = event.clientX / window.innerWidth - 0.5;
			const dy = event.clientY / window.innerHeight - 0.5;
			for (const mover of movers) {
				mover.x(dx * PUSH * 2 * mover.depth);
				mover.y(dy * PUSH * 2 * mover.depth);
			}
		};
		window.addEventListener("pointermove", onMove, { passive: true });
		return () => window.removeEventListener("pointermove", onMove);
	}, [registered]);

	return (
		<div className="lost" data-registered={registered} ref={rootRef}>
			<section
				aria-labelledby="lost-title"
				className="wrap cols state a-pencil lost-main"
			>
				<div className="area-side">
					<div className="area-side-in">
						<span className="mark">not found</span>
						<p className="note">misprint · error 404</p>
					</div>
				</div>
				<div className="area-body">
					<div
						aria-hidden="true"
						className="state-code lost-stage"
						data-cursor="label"
						data-cursor-label="misprint"
						ref={stageRef}
					>
						{PLATES.map((plate) => (
							<span
								className="lost-plate"
								data-depth={plate.depth}
								data-plate=""
								key={plate.name}
								style={
									{
										"--plate-ink": plate.color,
										"--x": `${plate.x}em`,
										"--y": `${plate.y}em`,
									} as CSSProperties
								}
							>
								404
							</span>
						))}
					</div>
					<h1 className="page-title" data-lost-rise="" id="lost-title">
						page not found
					</h1>
					<p className="post-lede" data-lost-rise="">
						this one got misprinted. the page doesn't exist; the work does.
					</p>
					<div className="state-actions" data-lost-rise="">
						<LiquidButton href="/strip" label="home">
							back to the start
						</LiquidButton>
						{PAGES.map((page) => (
							<a
								className={`ln a-${page.area}`}
								data-cursor="nav"
								href={page.href}
								key={page.href}
							>
								{page.label}
							</a>
						))}
					</div>
					<div className="lost-register-row" data-lost-rise="">
						<button
							aria-pressed={registered}
							className="ln a-pencil s-link-button"
							data-cursor="nav"
							onClick={toggle}
							type="button"
						>
							line up the plates
						</button>
						<p className="note" role="status">
							{registered
								? "in register. still nothing here, though."
								: "three plates slipped. move the pointer and they slip further."}
						</p>
					</div>
				</div>
			</section>
		</div>
	);
}
