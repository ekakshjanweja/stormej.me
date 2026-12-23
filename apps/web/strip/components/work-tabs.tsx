"use client";

import {
	type AnimationEvent,
	type KeyboardEvent,
	useCallback,
	useId,
	useRef,
	useState,
} from "react";
import { firstYear, STATS, WORK } from "@/lib/strip/profile";
import { playSfx } from "@/lib/strip/sfx";
import { WORK_LINES } from "@/lib/work-lines";
import { useMovable } from "../lib/movable";
import { StripArea } from "./area";
import { PageLink } from "./page-link";
import { ProgressiveImage } from "./progressive-image";
import { type Screen, ShotCycle } from "./shot-cycle";

/* at a glance, and the work itself, side by side. the teams are tabs: pick
   one and the phone beside it takes on that app's screens while the notes
   swap to that job. bullzeye, the job now, is up first; "view details" goes to the full
   story on stormej.me */

const LOGOS: Record<string, string> = {
	bullzeye: "/media/bullzeye.webp",
	"digital-domi": "/media/digital-domi.svg",
	"fpv-labs": "/media/fpv_light.webp",
	merlin: "/media/merlin.svg",
	"team-black-box": "/media/team-black-box.webp",
	zuai: "/media/zuai.svg",
};

/* every screen each case has, in the order its story tells it */
const SCREENS: Record<string, string[]> = {
	bullzeye: ["one", "two", "four", "six"].map((n) => `bullzeye_${n}`),
	"digital-domi": ["one", "two", "three", "four", "five", "six", "seven"].map(
		(n) => `domi_${n}`
	),
	"fpv-labs": [
		"one",
		"two",
		"three",
		"four",
		"five",
		"six",
		"seven",
		"eight",
	].map((n) => `fpv_${n}`),
	merlin: [
		"merlin_one",
		"merlin_two",
		"merlin_three",
		"merlin_four",
		"merlin_five",
		"merlin_six",
		"merlin_seven",
		"wallflower_one",
		"wallflower_two",
	],
	zuai: ["zuai_one", "zuai_two", "zuai_three"],
};

/* the line under a company's name: the product where it has one */
const PRODUCT: Record<string, string> = {
	"fpv-labs": "stera capture",
	merlin: "merlin and wallflower",
	zuai: "professor curious",
};

/* each screen is kept in both themes. the plain file is the theme it was
   first shot in (bullzeye's dark, the rest light); the twin carries the
   other theme's suffix. wallflower and zuai's store art have only the one */
const TWIN: Record<string, "dark" | "light"> = {
	bullzeye: "light",
	"digital-domi": "dark",
	"fpv-labs": "dark",
	merlin: "dark",
};

const screensFor = (slug: string): Screen[] =>
	(SCREENS[slug] ?? []).map((name) => {
		const src = `/media/cases/${slug}/${name}.webp`;
		const twin = name.startsWith("wallflower") ? undefined : TWIN[slug];
		if (!twin) {
			return { dark: src, light: src };
		}
		const other = `/media/cases/${slug}/${name}_${twin}.webp`;
		return twin === "light"
			? { dark: src, light: other }
			: { dark: other, light: src };
	});

const years = (start: string, end: string | null) => {
	const from = start.slice(0, 4);
	if (!end) {
		return `${from}–now`;
	}
	const to = end.slice(0, 4);
	return from === to ? from : `${from}–${to.slice(-2)}`;
};

const FIRST = "bullzeye";

/** a team's logo, as a tab. it can be picked up and flung about; let go
    and it springs back into its place. a drag doesn't count as a pick */
function LogoTab({
	active,
	company,
	id,
	onPick,
	slug,
}: {
	active: boolean;
	company: string;
	id: string;
	onPick: (slug: string) => void;
	slug: string;
}) {
	const ref = useRef<HTMLButtonElement>(null);
	const movedRef = useMovable(ref, { home: true });
	const src = LOGOS[slug];

	const pick = useCallback(() => {
		if (movedRef.current) {
			return;
		}
		onPick(slug);
		/* a mouse doesn't focus a tile, since it can be dragged. but if the
		   arrow keys left the focus on another one, it comes along */
		const tile = ref.current;
		if (tile?.parentElement?.contains(document.activeElement)) {
			tile.focus({ preventScroll: true });
		}
	}, [movedRef, onPick, slug]);

	return (
		<button
			aria-controls={`${id}-panel`}
			aria-label={company}
			aria-selected={active}
			className="s-logo"
			data-sfx="switch"
			data-slug={slug}
			id={`${id}-${slug}`}
			onClick={pick}
			ref={ref}
			role="tab"
			tabIndex={active ? 0 : -1}
			type="button"
		>
			{src ? (
				<ProgressiveImage
					alt=""
					draggable={false}
					fill
					sizes="72px"
					src={src}
				/>
			) : null}
			<span aria-hidden="true" className="s-logo-name">
				{company}
			</span>
		</button>
	);
}

/* picks made faster than teams fade never pile up past this many */
const MOST_TEAMS = 4;

/** a team's phones, on the mat. a picked team is laid over the one before
    it and fades in; the one under it goes once it's covered. the phones
    stand in the same places, so only what's on them changes */
function TeamScreens({
	job,
	leaving,
	onGone,
	pick,
}: {
	job: (typeof WORK)[number];
	leaving: boolean;
	onGone: (pick: number) => void;
	pick: number;
}) {
	const screens = screensFor(job.slug);
	const logo = LOGOS[job.slug];
	const onAnimationEnd = useCallback(
		(event: AnimationEvent) => {
			if (event.animationName.startsWith("team-out")) {
				onGone(pick);
			}
		},
		[onGone, pick]
	);
	return (
		<div
			className="s-team"
			data-picked={pick > 0 ? "" : undefined}
			inert={leaving}
		>
			<div
				className="s-team-phones"
				data-leaving={leaving ? "" : undefined}
				onAnimationEnd={onAnimationEnd}
			>
				{screens.length > 0 ? (
					<ShotCycle alt={`the ${job.company} app`} screens={screens} />
				) : (
					<span className="cycle cycle-empty">
						{logo ? (
							<span className="cycle-logo">
								<ProgressiveImage alt="" fill sizes="160px" src={logo} />
							</span>
						) : null}
						<span className="cycle-note">screens coming soon</span>
					</span>
				)}
			</div>
		</div>
	);
}

export function WorkTabs() {
	const id = useId();
	/* the team that's up is the last; any before it are on their way out */
	const [teams, setTeams] = useState([{ pick: 0, slug: FIRST }]);
	const selected = teams.at(-1)?.slug ?? FIRST;
	const setSelected = useCallback(
		(slug: string) =>
			setTeams((current) => {
				const up = current.at(-1);
				return up?.slug === slug
					? current
					: [
							...current.slice(1 - MOST_TEAMS),
							{ pick: (up?.pick ?? 0) + 1, slug },
						];
			}),
		[]
	);
	const onGone = useCallback(
		(pick: number) =>
			setTeams((current) => current.filter((team) => team.pick !== pick)),
		[]
	);
	const tabsRef = useRef<HTMLDivElement>(null);
	const job = WORK.find((item) => item.slug === selected) ?? WORK[0];

	/* arrows move along the tabs, as a tablist should */
	const onKeyDown = useCallback(
		(event: KeyboardEvent<HTMLDivElement>) => {
			const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
			if (!step) {
				return;
			}
			event.preventDefault();
			const index = WORK.findIndex((item) => item.slug === selected);
			const next = WORK[(index + step + WORK.length) % WORK.length];
			if (next) {
				setSelected(next.slug);
				playSfx("switch");
				tabsRef.current
					?.querySelector<HTMLElement>(`[data-slug="${next.slug}"]`)
					?.focus();
			}
		},
		[selected, setSelected]
	);

	if (!job) {
		return null;
	}
	return (
		<StripArea
			area="work"
			aria-labelledby="glance-title"
			className="s-process s-work"
			data-process=""
			label="work"
			note="at a glance"
		>
			<h2 className="area-title s-glance-title" id="glance-title">
				where i've worked
			</h2>
			<div className="s-work-grid">
				<div className="s-glance-col" data-process-index="">
					<dl className="s-stats">
						<div>
							<dt>roles</dt>
							<dd>{STATS.startups}</dd>
						</div>
						<div>
							<dt>since</dt>
							<dd>{firstYear()}</dd>
						</div>
					</dl>
					<p className="s-tabs-hint">pick a team</p>
					<div
						aria-label="teams"
						className="s-logos"
						onKeyDown={onKeyDown}
						ref={tabsRef}
						role="tablist"
					>
						{WORK.map((item) => (
							<LogoTab
								active={item.slug === selected}
								company={item.company}
								id={id}
								key={item.slug}
								onPick={setSelected}
								slug={item.slug}
							/>
						))}
					</div>
				</div>

				<div
					aria-labelledby={`${id}-${job.slug}`}
					className="s-process-body s-work-panel"
					id={`${id}-panel`}
					role="tabpanel"
				>
					<div className="s-shots" data-process-shot="">
						{teams.map(({ pick, slug }) => {
							const team = WORK.find((item) => item.slug === slug);
							return team ? (
								<TeamScreens
									job={team}
									key={pick}
									leaving={pick !== teams.at(-1)?.pick}
									onGone={onGone}
									pick={pick}
								/>
							) : null;
						})}
					</div>
					<div className="s-process-meta" key={job.slug}>
						<p className="s-caption">
							<span>{years(job.start, job.end)}</span>
							<span>{job.role}</span>
						</p>
						<h3 className="s-process-title" data-process-title="">
							<span>{job.company}</span>
							<span className="s-process-sub">
								{PRODUCT[job.slug] ?? job.tech.slice(0, 2).join(" · ")}
							</span>
						</h3>
						<p className="s-process-text">{WORK_LINES[job.slug]}</p>
						<PageLink
							className="ln a-work s-detail"
							href={job.href}
							label={job.company}
						>
							view details <span aria-hidden="true">→</span>
						</PageLink>
					</div>
				</div>
			</div>
		</StripArea>
	);
}
