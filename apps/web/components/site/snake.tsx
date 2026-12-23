"use client";

import {
	type KeyboardEvent,
	type PointerEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { playSound } from "@/lib/sound";

/* snake at the foot of every page, in the house inks: the snake is drawn in
   pencil, each mark it eats is one of the five area inks, and every ink it
   swallows stays in its body, so a long run reads like a highlighter strip.
   the board only listens while it has focus, so the site's single keys
   (w, a, s...) still work everywhere else */

const CELL = 16;
const ROWS_WIDE = 9;
const ROWS_NARROW = 10;
const NARROW = 640;
const START_LENGTH = 4;
const WAIT_FROM_FOOT = 2;
const START_MS = 125;
const FASTEST_MS = 70;
const FASTER_BY_MS = 2;
const SWIPE_PX = 24;
const BEST_KEY = "stormej.snake.best";
const BEST_DELAY_MS = 260;
const INKS = ["work", "projects", "blog", "trove", "about"] as const;

type Ink = (typeof INKS)[number];
type Status = "idle" | "playing" | "paused" | "over";
interface Point {
	x: number;
	y: number;
}
interface Game {
	body: Point[];
	cols: number;
	dir: Point;
	food: Point & { ink: Ink };
	/** the ink each body segment carries, head first; null is pencil */
	inks: (Ink | null)[];
	ms: number;
	queue: Point[];
	rows: number;
}

const UP = { x: 0, y: -1 };
const DOWN = { x: 0, y: 1 };
const LEFT = { x: -1, y: 0 };
const RIGHT = { x: 1, y: 0 };

const KEY_DIRS: Record<string, Point> = {
	ArrowDown: DOWN,
	ArrowLeft: LEFT,
	ArrowRight: RIGHT,
	ArrowUp: UP,
	a: LEFT,
	d: RIGHT,
	s: DOWN,
	w: UP,
};

function readBest(): number {
	try {
		return Number(localStorage.getItem(BEST_KEY)) || 0;
	} catch {
		return 0;
	}
}

function saveBest(best: number): void {
	try {
		localStorage.setItem(BEST_KEY, String(best));
	} catch {
		// storage blocked: the best score lasts the visit
	}
}

const randomInk = (): Ink =>
	INKS[Math.floor(Math.random() * INKS.length)] ?? "work";

function placeFood(body: Point[], cols: number, rows: number): Game["food"] {
	const taken = new Set(body.map((p) => `${p.x},${p.y}`));
	const free: Point[] = [];
	for (let y = 0; y < rows; y += 1) {
		for (let x = 0; x < cols; x += 1) {
			if (!taken.has(`${x},${y}`)) {
				free.push({ x, y });
			}
		}
	}
	const spot = free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
	return { ...spot, ink: randomInk() };
}

function newGame(cols: number, rows: number): Game {
	return gameFrom(cols, rows, Math.floor(rows / 2));
}

/** the board before play: the snake waits near its foot, the first ink ahead
    of it on the same row, because the words and the button stand in the
    middle, and on a phone they reach across the whole board */
function waitingGame(cols: number, rows: number): Game {
	const y = rows - WAIT_FROM_FOOT;
	const game = gameFrom(cols, rows, y);
	return { ...game, food: { ...game.food, x: Math.floor(cols / 2), y } };
}

function gameFrom(cols: number, rows: number, y: number): Game {
	const head = Math.min(START_LENGTH + 1, cols - 1);
	const body = Array.from({ length: START_LENGTH }, (_, i) => ({
		x: head - i,
		y,
	}));
	return {
		body,
		cols,
		dir: RIGHT,
		food: placeFood(body, cols, rows),
		inks: body.map(() => null),
		ms: START_MS,
		queue: [],
		rows,
	};
}

/** moves one step; returns whether it ate, or null when it crashed */
function step(game: Game): boolean | null {
	const next = game.queue.shift();
	if (next) {
		game.dir = next;
	}
	const head = game.body[0] as Point;
	const moved = { x: head.x + game.dir.x, y: head.y + game.dir.y };
	const outside =
		moved.x < 0 || moved.y < 0 || moved.x >= game.cols || moved.y >= game.rows;
	const ate = moved.x === game.food.x && moved.y === game.food.y;
	/* the tail moves out of the way this step unless it ate */
	const rest = ate ? game.body : game.body.slice(0, -1);
	if (outside || rest.some((p) => p.x === moved.x && p.y === moved.y)) {
		return null;
	}
	game.body = [moved, ...rest];
	if (ate) {
		game.inks.push(game.food.ink);
		game.food = placeFood(game.body, game.cols, game.rows);
		game.ms = Math.max(FASTEST_MS, game.ms - FASTER_BY_MS);
	}
	return ate;
}

function readColors() {
	const css = getComputedStyle(document.documentElement);
	const read = (name: string) => css.getPropertyValue(name).trim();
	return {
		board: read("--paper-2"),
		head: read("--ink"),
		inks: Object.fromEntries(
			INKS.map((ink) => [ink, read(`--ink-${ink}`)])
		) as Record<Ink, string>,
		pencil: read("--ink-pencil"),
	};
}

function draw(canvas: HTMLCanvasElement, game: Game): void {
	const context = canvas.getContext("2d");
	if (!context) {
		return;
	}
	const ratio = window.devicePixelRatio || 1;
	const width = game.cols * CELL;
	const height = game.rows * CELL;
	if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
		canvas.width = width * ratio;
		canvas.height = height * ratio;
		canvas.style.width = `${width}px`;
		canvas.style.height = `${height}px`;
	}
	context.setTransform(ratio, 0, 0, ratio, 0, 0);
	const colors = readColors();
	context.fillStyle = colors.board;
	context.fillRect(0, 0, width, height);

	const cell = (p: Point, inset: number, fill: string) => {
		context.fillStyle = fill;
		context.beginPath();
		context.roundRect(
			p.x * CELL + inset,
			p.y * CELL + inset,
			CELL - inset * 2,
			CELL - inset * 2,
			3
		);
		context.fill();
	};

	cell(game.food, 3, colors.inks[game.food.ink]);
	game.body.forEach((p, i) => {
		const ink = game.inks[i];
		let fill = colors.pencil;
		if (i === 0) {
			fill = colors.head;
		} else if (ink) {
			fill = colors.inks[ink];
		}
		cell(p, 1, fill);
	});
}

export function Snake() {
	const boardRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const gameRef = useRef<Game | null>(null);
	const swipeRef = useRef<Point | null>(null);
	const [status, setStatus] = useState<Status>("idle");
	const [score, setScore] = useState(0);
	const [best, setBest] = useState(0);

	useEffect(() => setBest(readBest()), []);

	/* the board fills the column's width; its rows stay fixed per layout */
	const fit = useCallback(() => {
		const board = boardRef.current;
		const canvas = canvasRef.current;
		if (!(board && canvas)) {
			return;
		}
		const width = board.clientWidth;
		const cols = Math.max(12, Math.floor(width / CELL));
		const rows = width < NARROW ? ROWS_NARROW : ROWS_WIDE;
		const game = gameRef.current;
		if (!game || game.cols !== cols || game.rows !== rows) {
			gameRef.current = waitingGame(cols, rows);
		}
		draw(canvas, gameRef.current as Game);
	}, []);

	useEffect(() => {
		const board = boardRef.current;
		if (!board) {
			return;
		}
		fit();
		const observer = new ResizeObserver(() => {
			if (status !== "playing") {
				fit();
			}
		});
		observer.observe(board);
		/* the theme or the paper's tint changed: redraw in the new inks */
		const themes = new MutationObserver(() => {
			const game = gameRef.current;
			if (game && canvasRef.current) {
				draw(canvasRef.current, game);
			}
		});
		themes.observe(document.documentElement, {
			attributeFilter: ["class", "data-tint"],
		});
		return () => {
			observer.disconnect();
			themes.disconnect();
		};
	}, [fit, status]);

	/* the clock: one step per tick, quicker with every ink eaten */
	useEffect(() => {
		if (status !== "playing") {
			return;
		}
		let timer = 0;
		const tick = () => {
			const game = gameRef.current;
			const canvas = canvasRef.current;
			if (!(game && canvas)) {
				return;
			}
			const ate = step(game);
			if (ate === null) {
				const final = game.inks.length - START_LENGTH;
				const before = readBest();
				playSound("snake-crash");
				/* a new best, over one that was already there, gets its three notes */
				if (before > 0 && final > before) {
					window.setTimeout(() => playSound("snake-best"), BEST_DELAY_MS);
				}
				setBest((previous) => {
					const next = Math.max(previous, final);
					saveBest(next);
					return next;
				});
				setStatus("over");
				return;
			}
			if (ate) {
				const eaten = game.inks.length - START_LENGTH;
				playSound("snake-bite", { step: eaten });
				setScore(eaten);
			}
			draw(canvas, game);
			timer = window.setTimeout(tick, game.ms);
		};
		timer = window.setTimeout(tick, gameRef.current?.ms ?? START_MS);
		return () => window.clearTimeout(timer);
	}, [status]);

	/* leaving the tab or the board pauses */
	useEffect(() => {
		if (status !== "playing") {
			return;
		}
		const pause = () => {
			if (document.visibilityState === "hidden") {
				setStatus("paused");
			}
		};
		document.addEventListener("visibilitychange", pause);
		return () => document.removeEventListener("visibilitychange", pause);
	}, [status]);

	const start = useCallback(() => {
		const game = gameRef.current;
		if (status === "over" || status === "idle" || !game) {
			const fresh = newGame(game?.cols ?? 24, game?.rows ?? ROWS_WIDE);
			gameRef.current = fresh;
			setScore(0);
			if (canvasRef.current) {
				draw(canvasRef.current, fresh);
			}
		}
		boardRef.current?.focus({ preventScroll: true });
		playSound("snake-start");
		setStatus("playing");
	}, [status]);

	const turn = useCallback((dir: Point) => {
		const game = gameRef.current;
		if (!game) {
			return;
		}
		const last = game.queue.at(-1) ?? game.dir;
		const reverses = last.x === -dir.x && last.y === -dir.y;
		const same = last.x === dir.x && last.y === dir.y;
		if (!(reverses || same) && game.queue.length < 2) {
			game.queue.push(dir);
			playSound("snake-turn");
		}
	}, []);

	const onKeyDown = useCallback(
		(event: KeyboardEvent<HTMLDivElement>) => {
			if (event.metaKey || event.ctrlKey || event.altKey) {
				return;
			}
			const dir =
				KEY_DIRS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
			const toggle = event.key === " " || event.key === "Enter";
			if (!(dir || toggle)) {
				return;
			}
			/* the board's keys are the game's, not the page's or the site's */
			event.preventDefault();
			event.stopPropagation();
			if (toggle) {
				if (status === "playing") {
					setStatus("paused");
				} else {
					start();
				}
				return;
			}
			if (dir) {
				if (status !== "playing") {
					start();
				}
				turn(dir);
			}
		},
		[start, status, turn]
	);

	const onPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
		swipeRef.current = { x: event.clientX, y: event.clientY };
	}, []);

	const onPointerUp = useCallback(
		(event: PointerEvent<HTMLDivElement>) => {
			const from = swipeRef.current;
			swipeRef.current = null;
			if (!from || status !== "playing") {
				return;
			}
			const dx = event.clientX - from.x;
			const dy = event.clientY - from.y;
			if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) {
				return;
			}
			if (Math.abs(dx) > Math.abs(dy)) {
				turn(dx > 0 ? RIGHT : LEFT);
			} else {
				turn(dy > 0 ? DOWN : UP);
			}
		},
		[status, turn]
	);

	const onBlur = useCallback(() => {
		if (status === "playing") {
			setStatus("paused");
		}
	}, [status]);

	let message: string | null = null;
	if (status === "over") {
		message = `${score} ${score === 1 ? "ink" : "inks"}`;
	} else if (status === "paused") {
		message = "paused";
	}
	const action = {
		idle: "play",
		over: "again",
		paused: "go on",
		playing: null,
	}[status];

	return (
		<section aria-labelledby="snake-h" className="colo-game">
			<div className="game-head">
				<h2 className="colo-h" id="snake-h">
					snake
				</h2>
				<p aria-live="polite" className="game-score">
					<span>{score}</span> eaten
					{best > 0 ? <span className="game-best">best {best}</span> : null}
				</p>
			</div>
			{/* the board is the game's focus target (role application), so its
			    arrow keys stay inside it; keys and swipes steer, the buttons start */}
			{/* biome-ignore-start lint/a11y/noNoninteractiveTabindex: see above */}
			{/* biome-ignore-start lint/a11y/noNoninteractiveElementInteractions: see above */}
			<div
				aria-label="snake board: arrow keys or wasd to steer, space to pause"
				className="game-board"
				data-status={status}
				onBlur={onBlur}
				onKeyDown={onKeyDown}
				onPointerDown={onPointerDown}
				onPointerUp={onPointerUp}
				ref={boardRef}
				role="application"
				tabIndex={0}
			>
				<canvas ref={canvasRef} />
				{action ? (
					<div className="game-veil">
						{message ? <p className="game-message">{message}</p> : null}
						<button className="btn btn-solid" onClick={start} type="button">
							{action}
						</button>
						{status === "idle" ? (
							<p className="game-hint">
								arrows, wasd or a swipe. every ink you eat stays in you.
							</p>
						) : null}
					</div>
				) : null}
			</div>
			{/* biome-ignore-end lint/a11y/noNoninteractiveElementInteractions: see above */}
			{/* biome-ignore-end lint/a11y/noNoninteractiveTabindex: see above */}
		</section>
	);
}
