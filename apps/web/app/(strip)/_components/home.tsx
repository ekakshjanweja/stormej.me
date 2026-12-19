"use client";

import { type PointerEvent, useCallback, useRef } from "react";
import type { YearTotal } from "@/lib/strip/github-activity";
import {
	LINKS,
	PERSON,
	PORTRAITS,
	PROJECTS,
	SITE,
	WORK,
} from "@/lib/strip/profile";
import { playPluck, playSfx } from "@/lib/strip/sfx";
import {
	gsap,
	reducedMotion,
	ScrollTrigger,
	SplitText,
	scrollToY,
	useEntrance,
} from "../_lib/gsap";
import { type Along, at } from "../_lib/reveals";
import { INTRO_CARD, PRACTICE_CARD, STACK_CARD } from "./about-cards";
import { StripArea } from "./area";
import { EmailPopover } from "./email-popover";
import { ExternalLink } from "./external-link";
import { type FacePhoto, Faces, type Spot } from "./faces";
import { HeroReel } from "./hero-reel";
import { HomeBuilds, HomeMore } from "./home-more";
import { LiquidButton } from "./liquid-button";
import { Magnetic, MagneticFace } from "./magnetic";
import { Sideways } from "./sideways";
import { WorkTabs } from "./work-tabs";

/* about's faces: three, in a row under its tag, in every layout. reached
   for, each opens a card of what the about page said */
const END_FACES: FacePhoto[] = [
	{ ...PORTRAITS.elevator, card: INTRO_CARD },
	{ ...PORTRAITS.shimla, card: PRACTICE_CARD },
	{ ...PORTRAITS.rooftop, card: STACK_CARD },
];
/* the faces sit in a row under the about tag (reading.css), so a spot only
   gives each one its size and tilt, dealt afresh each visit */
const END_SPOTS: Spot[] = [
	{ size: 4.75, tilt: -7 },
	{ size: 4.25, tilt: 6 },
	{ size: 4.5, tilt: -4 },
];

/* what i do: four words, each with the work that shows it, three apiece
   and no name twice. the slugs are WORK's and PROJECTS', so the names and
   links come from the same place the rest of the strip reads */
const SKILLS = [
	{
		area: "work",
		shows: ["fpv-labs", "digital-domi", "merlin"],
		word: "mobile",
	},
	{ area: "projects", shows: ["umber", "aarthiqai", "turi"], word: "ai" },
	{ area: "trove", shows: ["bullzeye", "burrow", "lumen"], word: "native" },
	{
		area: "blog",
		shows: ["flux", "stormejislive", "gdocs"],
		word: "full stack",
	},
] as const;

const SHOWN = new Map<string, { href: string; name: string }>([
	...WORK.map(
		(job) => [job.slug, { href: job.href, name: job.company }] as const
	),
	...PROJECTS.map(
		(project) =>
			[project.slug, { href: project.href, name: project.title }] as const
	),
]);

/* the hero, once the curtain lifts: masked lines rise and
   un-squash, the clip springs up */
const heroEntrance = () => {
	const lines = (selector: string, delay: number) => {
		for (const [index, element] of gsap.utils
			.toArray<HTMLElement>(selector)
			.entries()) {
			SplitText.create(element, {
				aria: "auto",
				autoSplit: true,
				mask: "lines",
				onSplit: (self) =>
					gsap.from(self.lines, {
						delay: delay + index * 0.08,
						duration: 1.1,
						ease: "expo.out",
						scaleY: 1.12,
						stagger: 0.06,
						transformOrigin: "left bottom",
						yPercent: 110,
					}),
				type: "lines",
			});
		}
	};
	lines("[data-hero-title]", 0);
	lines("[data-hero-sub]", 0.35);
	gsap.from("[data-hero-photo]", {
		autoAlpha: 0,
		duration: 1.2,
		ease: "back.out(1.4)",
		scale: 0.95,
		y: 30,
	});
};

/* scroll reveals, hung off the sideways tween when there is one */
const reveals = (along: Along) => {
	for (const word of gsap.utils.toArray<HTMLElement>("[data-strip-word]")) {
		gsap.from(word, {
			duration: 1.1,
			ease: "expo.out",
			scrollTrigger: { trigger: word, ...at(along, "85%") },
			yPercent: 110,
		});
	}

	const process = document.querySelector("[data-process]");
	if (process) {
		gsap
			.timeline({ scrollTrigger: { trigger: process, ...at(along, "75%") } })
			.from("[data-process-index]", {
				autoAlpha: 0,
				duration: 0.8,
				ease: "power3.out",
				y: 40,
			})
			.from(
				"[data-process-shot]",
				{ duration: 1.2, ease: "expo.out", scale: 0.88, stagger: 0.1 },
				0
			)
			.from(
				"[data-process-shot] img",
				{ duration: 1.5, ease: "expo.out", scale: 1.14 },
				0
			)
			.from(
				"[data-process-title] > span",
				{ duration: 1.1, ease: "expo.out", stagger: 0.06, yPercent: 110 },
				0.75
			);
	}

	for (const item of gsap.utils.toArray<HTMLElement>("[data-home-reveal]")) {
		gsap.from(item, {
			autoAlpha: 0,
			duration: 0.9,
			ease: "power3.out",
			scrollTrigger: { trigger: item, ...at(along, "90%") },
			y: 30,
		});
	}

	signOff();
};

/* arriving at "let's have a chat" signs the page off: the five tab
   colours draw across under it as short marker strokes, one after the
   other, with a quiet paper sweep (when sound is on). no tick: it comes
   from scrolling, and haptics only follow a tap. it fires arriving from
   either direction, and never under reduced motion (reveals don't run
   then), where the strokes are simply there */
const SIGN_OFF_COOLDOWN_MS = 4000;
/* it sits below the sideways ride in both layouts, so it fires once its
   top is a little above the middle */
const SIGN_OFF_AT = "55%";

const signOff = () => {
	const strokes = gsap.utils.toArray<HTMLElement>("[data-sign-off] > span");
	const panel = strokes[0]?.closest("section");
	if (!panel) {
		return;
	}
	let last = Number.NEGATIVE_INFINITY;
	const fire = () => {
		const now = performance.now();
		if (now - last < SIGN_OFF_COOLDOWN_MS) {
			return;
		}
		last = now;
		playSfx("slide");
		gsap.fromTo(
			strokes,
			{ scaleX: 0 },
			{
				duration: 0.22,
				ease: "power2.out",
				scaleX: 1,
				stagger: 0.07,
				transformOrigin: "left center",
			}
		);
	};
	ScrollTrigger.create({
		onEnter: fire,
		onEnterBack: fire,
		trigger: panel,
		...at(undefined, SIGN_OFF_AT),
	});
};

const SIGN_OFF = ["work", "projects", "blog", "trove", "about"] as const;

/* the strokes wobble like a plucked string: translate and rotate, so they
   ride on top of the transform the sign-off draws them in with */
const WOBBLE: Keyframe[] = [
	{ rotate: "0deg", translate: "0 0" },
	{ rotate: "-4deg", translate: "0 -3px" },
	{ rotate: "3deg", translate: "0 2px" },
	{ rotate: "-1.5deg", translate: "0 -1px" },
	{ rotate: "0deg", translate: "0 0" },
];

/** one stroke of the sign-off: reach for it and it's plucked, a note of
    its own and a wobble */
function SignOffStroke({
	area,
	step,
}: {
	area: (typeof SIGN_OFF)[number];
	step: number;
}) {
	const pluck = useCallback(
		(event: PointerEvent<HTMLSpanElement>) => {
			if (!reducedMotion()) {
				event.currentTarget.animate(WOBBLE, {
					duration: 520,
					easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
				});
			}
			playPluck(step);
		},
		[step]
	);
	return <span className={`a-${area}`} onPointerEnter={pluck} />;
}

export function Home({ github }: { github: YearTotal | null }) {
	const rootRef = useRef<HTMLDivElement>(null);

	useEntrance(rootRef, heroEntrance);

	const backToStart = useCallback(() => {
		scrollToY(0);
		document.getElementById("strip-main")?.focus({ preventScroll: true });
	}, []);

	return (
		<div className="home" ref={rootRef}>
			<Sideways reveal={reveals}>
				<section aria-labelledby="hero-name" className="wrap cols hero s-intro">
					<div className="hero-copy">
						<p className="s-kicker">
							<span className="note">from delhi, with good coffee</span>
						</p>
						<h1 className="statement" data-hero-title="" id="hero-name">
							{/* one text node: split into lines, a comma in its own node can
							    wrap to the start of the next line */}
							{`${PERSON.name}, ${PERSON.role}.`}
						</h1>
						<p className="lede" data-hero-sub="">
							i take products from idea to production.
						</p>
						<div className="actions">
							<LiquidButton href={`${SITE}/work`} label="work">
								see the work
							</LiquidButton>
							<ExternalLink className="ln a-about" href={LINKS.resume}>
								resume
							</ExternalLink>
						</div>
					</div>
					{/* the first screen plays one reel at a time, leading with a
					    different one each visit (hero-reel.tsx) */}
					<div className="s-hero-figure s-hero-reels" data-hero-photo="">
						<HeroReel />
					</div>
				</section>

				<StripArea
					area="pencil"
					aria-labelledby="expert-title"
					className="s-expert"
					label="what i do"
				>
					<h2 className="area-title" id="expert-title">
						i build the product, and the plumbing behind it
					</h2>
					<ul aria-label="what i do" className="s-words">
						{SKILLS.map(({ area, shows, word }) => (
							<li className={`s-word a-${area}`} key={word}>
								<span className="s-word-mask">
									<span data-strip-word="">{word}</span>
								</span>
								<ul aria-label={`${word}, shown in`} className="s-word-work">
									{shows.flatMap((slug) => {
										const shown = SHOWN.get(slug);
										return shown
											? [
													<li key={slug}>
														<a href={shown.href}>{shown.name}</a>
													</li>,
												]
											: [];
									})}
								</ul>
							</li>
						))}
					</ul>
				</StripArea>

				<WorkTabs github={github} />

				<HomeBuilds />

				<StripArea
					area="about"
					aria-labelledby="contact-title"
					className="s-contact"
					label="about"
					note="product, mobile and ai"
					side={
						<Faces
							className="faces-home"
							photos={END_FACES}
							spots={END_SPOTS}
						/>
					}
				>
					<h2 className="statement s-slogan" id="contact-title">
						turning messy ideas into fast, polished software
					</h2>
				</StripArea>

				{/* the music closes the strip, just before the chat */}
				<HomeMore />
			</Sideways>
			{/* the ride ends on the music; the chat follows it down the page,
			    straight into the footer, so the last screen is never empty */}
			<StripArea
				area="pencil"
				aria-labelledby="outro-title"
				className="s-outro"
				label="contact"
			>
				<h2 className="statement" id="outro-title">
					let's have a chat
				</h2>
				<span aria-hidden="true" className="s-sign-off" data-sign-off="">
					{SIGN_OFF.map((area, step) => (
						<SignOffStroke area={area} key={area} step={step} />
					))}
				</span>
				<div className="actions">
					<Magnetic>
						<EmailPopover className="btn btn-solid">
							<MagneticFace>{PERSON.email}</MagneticFace>
						</EmailPopover>
					</Magnetic>
					<Magnetic>
						<ExternalLink className="ln a-pencil" href={LINKS.cal}>
							<MagneticFace>book a call</MagneticFace>
						</ExternalLink>
					</Magnetic>
					<Magnetic>
						<button
							className="ln a-pencil s-link-button"
							onClick={backToStart}
							type="button"
						>
							<MagneticFace>back to the start</MagneticFace>
						</button>
					</Magnetic>
				</div>
			</StripArea>
		</div>
	);
}
