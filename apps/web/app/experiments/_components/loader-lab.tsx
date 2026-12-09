"use client";

import {
	ArrowLeft,
	ArrowRight,
	ArrowUpRight,
	ChevronUp,
	RotateCcw,
} from "lucide-react";
import {
	type MouseEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { GROUP_LABELS, LOADERS, type LoaderGroup } from "./loaders";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const GROUPS: LoaderGroup[] = ["home", "wild"];

/* the portfolio experiments live in apps/lab, served under /experiments/* by
   the vercel rewrite, so these are plain links and a full page load (in dev
   the lab runs on its own port, so they only resolve in production) */
const PORTFOLIO_EXPERIMENTS = [
	{
		blurb: "a portfolio that runs sideways",
		href: "/experiments/strip",
		name: "strip",
	},
	{
		blurb: "every portfolio experiment, live and archived",
		href: "/experiments/lab",
		name: "the lab",
	},
] as const;

function slugIndex(slug: string | null) {
	const i = LOADERS.findIndex((loader) => loader.slug === slug);
	return i === -1 ? 0 : i;
}

function IconButton({
	children,
	label,
	onClick,
}: {
	children: ReactNode;
	label: string;
	onClick: () => void;
}) {
	return (
		<button
			aria-label={label}
			className="icon-btn"
			onClick={onClick}
			title={label}
			type="button"
		>
			{children}
		</button>
	);
}

/**
 * Plays one loader at a time over the real home page, with a small dock to
 * step through them, replay, or pick one from the list. ←/→ step, esc skips.
 * The choice lives in ?l= so a loader can be linked to directly. Under
 * reduced motion nothing plays by itself: stepping only picks, and a loader
 * runs only from "play anyway".
 */
export function LoaderLab() {
	const [mounted, setMounted] = useState(false);
	const [index, setIndex] = useState(0);
	const [run, setRun] = useState(0);
	const [playing, setPlaying] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const [reduced, setReduced] = useState(false);
	const dock = useRef<HTMLDivElement>(null);

	/* point the lab at a loader without playing it */
	const select = useCallback((next: number) => {
		const i = (next + LOADERS.length) % LOADERS.length;
		setIndex(i);
		setMenuOpen(false);
		const url = new URL(window.location.href);
		url.searchParams.set("l", LOADERS[i]?.slug ?? "");
		window.history.replaceState(null, "", url);
		return i;
	}, []);

	const play = useCallback(
		(next: number) => {
			select(next);
			window.scrollTo({ behavior: "instant", top: 0 });
			setRun((r) => r + 1);
			setPlaying(true);
		},
		[select]
	);

	/* stepping plays, unless motion is reduced; then it only picks */
	const go = useCallback(
		(next: number) => (reduced ? select(next) : play(next)),
		[play, reduced, select]
	);

	const finish = useCallback(() => setPlaying(false), []);
	const stepBack = useCallback(() => go(index - 1), [go, index]);
	const stepForward = useCallback(() => go(index + 1), [go, index]);
	const replay = useCallback(() => play(index), [index, play]);
	const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);
	/* the menu's rows carry their index, so one handler serves them all */
	const pick = useCallback(
		(event: MouseEvent<HTMLButtonElement>) =>
			go(Number(event.currentTarget.dataset.index)),
		[go]
	);

	useEffect(() => {
		const slug = new URLSearchParams(window.location.search).get("l");
		const reduce = window.matchMedia(REDUCED_MOTION).matches;
		setReduced(reduce);
		setMounted(true);
		if (reduce) {
			setIndex(slugIndex(slug));
			return;
		}
		play(slugIndex(slug));
	}, [play]);

	/* the page holds still under a loader; the gutter stays so nothing shifts */
	useEffect(() => {
		if (!playing) {
			return;
		}
		const html = document.documentElement;
		const { overflow, scrollbarGutter } = html.style;
		html.style.overflow = "hidden";
		html.style.scrollbarGutter = "stable";
		return () => {
			html.style.overflow = overflow;
			html.style.scrollbarGutter = scrollbarGutter;
		};
	}, [playing]);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
				return;
			}
			if (event.key === "Escape") {
				if (playing) {
					finish();
				}
				setMenuOpen(false);
			} else if (event.key === "ArrowRight") {
				go(index + 1);
			} else if (event.key === "ArrowLeft") {
				go(index - 1);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [finish, go, index, playing]);

	useEffect(() => {
		if (!menuOpen) {
			return;
		}
		const onPointerDown = (event: PointerEvent) => {
			if (!dock.current?.contains(event.target as Node)) {
				setMenuOpen(false);
			}
		};
		window.addEventListener("pointerdown", onPointerDown);
		return () => window.removeEventListener("pointerdown", onPointerDown);
	}, [menuOpen]);

	/* before hydration a plain cover holds the page back, so the first loader
	   doesn't open on a flash of the finished page */
	if (!mounted) {
		return (
			<>
				<style>{".masthead,.thumbs{visibility:hidden}"}</style>
				<div className="lab-cover" />
			</>
		);
	}

	const current = LOADERS[index];
	if (!current) {
		return null;
	}
	const { Component } = current;
	const counter = `${String(index + 1).padStart(2, "0")}/${String(LOADERS.length).padStart(2, "0")}`;

	/* the loader and its skip button play over the whole page; the dock sits
	   in the page's flow under its head, so it never covers the content */
	const overlay = createPortal(
		<>
			{playing ? <Component key={run} onDone={finish} /> : null}

			{playing ? (
				<button
					className="btn btn-line btn-sm lab-skip"
					onClick={finish}
					type="button"
				>
					skip <kbd>esc</kbd>
				</button>
			) : null}
		</>,
		document.body
	);

	return (
		<>
			{overlay}
			<div className="lab-dock" data-hidden={playing ? "" : undefined}>
				<div className="lab-dock-in" ref={dock}>
					{menuOpen ? (
						<div className="lab-menu" id="lab-menu">
							{GROUPS.map((group) => (
								<div className="lab-menu-group" key={group}>
									<p className="label">{GROUP_LABELS[group]}</p>
									<ul>
										{LOADERS.map((loader, i) =>
											loader.group === group ? (
												<li key={loader.slug}>
													<button
														aria-current={i === index ? "true" : undefined}
														className="lab-item"
														data-index={i}
														onClick={pick}
														type="button"
													>
														<span className="label">
															{String(i + 1).padStart(2, "0")}
														</span>
														<span>
															<span className="lab-item-name">
																{loader.name}
															</span>
															<span className="lab-item-blurb">
																{loader.blurb}
															</span>
														</span>
													</button>
												</li>
											) : null
										)}
									</ul>
								</div>
							))}
							<div className="lab-menu-group">
								<p className="label">portfolio experiments</p>
								<ul>
									{PORTFOLIO_EXPERIMENTS.map((experiment) => (
										<li key={experiment.href}>
											<a className="lab-item" href={experiment.href}>
												<ArrowUpRight aria-hidden />
												<span>
													<span className="lab-item-name">
														{experiment.name}
													</span>
													<span className="lab-item-blurb">
														{experiment.blurb}
													</span>
												</span>
											</a>
										</li>
									))}
								</ul>
							</div>
						</div>
					) : null}

					<div
						aria-label="loader experiments"
						className="lab-bar"
						role="toolbar"
					>
						<IconButton label="previous loader" onClick={stepBack}>
							<ArrowLeft aria-hidden />
						</IconButton>
						<button
							aria-controls={menuOpen ? "lab-menu" : undefined}
							aria-expanded={menuOpen}
							aria-haspopup="true"
							className="btn btn-sm lab-pick"
							onClick={toggleMenu}
							type="button"
						>
							<span className="lab-count">{counter}</span>
							<span className="lab-name">{current.name}</span>
							<ChevronUp aria-hidden />
						</button>
						<IconButton label="next loader" onClick={stepForward}>
							<ArrowRight aria-hidden />
						</IconButton>
						<button
							className="btn btn-solid btn-sm lab-play a-pencil"
							onClick={replay}
							type="button"
						>
							<RotateCcw aria-hidden />
							{reduced ? "play anyway" : "replay"}
						</button>
					</div>
				</div>
			</div>
		</>
	);
}
