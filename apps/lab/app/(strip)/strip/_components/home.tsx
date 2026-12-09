"use client";

import { useCallback, useRef } from "react";
import type { YearTotal } from "@/lib/github-activity";
import { LINKS, PERSON, PORTRAITS, PROJECTS, SITE } from "@/lib/profile";
import { playSfx } from "@/lib/sfx";
import {
	gsap,
	ScrollTrigger,
	SplitText,
	scrollToY,
	useEntrance,
} from "../_lib/gsap";
import { type Along, at } from "../_lib/reveals";
import { PRACTICE_CARD, STACK_CARD } from "./about-cards";
import { StripArea } from "./area";
import { DragPhoto } from "./drag-photo";
import { EmailPopover } from "./email-popover";
import { ExternalLink } from "./external-link";
import { type FacePhoto, Faces, type Spot } from "./faces";
import { HomeBuilds, HomeMore } from "./home-more";
import { LiquidButton } from "./liquid-button";
import { Magnetic, MagneticFace } from "./magnetic";
import { ReelCycle } from "./reel-cycle";
import { Sideways } from "./sideways";
import { WorkTabs } from "./work-tabs";

/* near the end: two faces. stacked they sit in a row in the margin;
   sideways they scatter about the panel, away from the words */
/* reached for, each opens a card of what the about page said */
const END_FACES: FacePhoto[] = [
	{ ...PORTRAITS.shimla, card: PRACTICE_CARD },
	{ ...PORTRAITS.rooftop, card: STACK_CARD },
];
/* two spots, well apart and clear of the slogan, so one face's card never
   covers the other face. which face lands where still changes each visit */
const END_SPOTS: Spot[] = [
	{ left: "8%", size: 4.75, tilt: -7, top: "52%" },
	{ right: "9%", size: 4.25, tilt: 6, top: "16%" },
];

const WORDS = ["mobile", "ai", "native", "full stack"] as const;

/* the hero's picture, the one you can drag: a real clip of a current
   build, on the site's plate. the first of the home's featured projects
   that has a clip of its current look: umber once its launch film is in,
   aarthiq until then. a desktop clip keeps its own landscape shape */
const HERO = ["umber", "aarthiqai"]
	.map((slug) => PROJECTS.find((project) => project.slug === slug))
	.find((project) => project?.video && project.image);
const HERO_RATIO = 16 / 9;

/* the hero, once the preloader or curtain lifts: masked lines rise and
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

	cameraFlash(along);
};

/* arriving at "let's have a chat" sets off a camera flash over it: a
   charge, a soft bloom of light with a faint streak across, and an
   afterimage of the ink that burns off. the page stays readable through
   it. it fires arriving from either direction, and never under reduced
   motion (reveals don't run then) */
const FLASH_COOLDOWN_MS = 4000;
/* the flash cue whines for this long before it pops */
const FLASH_CHARGE = 0.27;
/* sideways it fires once the panel is well onto the screen; stacked, once
   its top is a little above the middle */
const FLASH_AT = { sideways: "40%", stacked: "55%" } as const;

const cameraFlash = (along: Along) => {
	const flash = document.querySelector<HTMLElement>("[data-flash]");
	const target = document.querySelector<HTMLElement>("[data-flash-target]");
	const panel = target?.closest("section");
	if (!(flash && target && panel)) {
		return;
	}
	const white = flash.querySelector("[data-flash-white]");
	const burn = flash.querySelector("[data-flash-burn]");
	const streak = flash.querySelector("[data-flash-streak]");
	let last = Number.NEGATIVE_INFINITY;

	const fire = () => {
		const now = performance.now();
		if (now - last < FLASH_COOLDOWN_MS) {
			return;
		}
		last = now;
		/* the burst sits on the words and follows them, since the page can
		   keep moving under the flash */
		const follow = () => {
			const box = target.getBoundingClientRect();
			flash.style.setProperty("--fx", `${box.left + box.width * 0.5}px`);
			flash.style.setProperty("--fy", `${box.top + box.height * 0.5}px`);
		};
		follow();
		playSfx("flash");

		const pop = FLASH_CHARGE;
		gsap
			.timeline({ onUpdate: follow })
			.set(flash, { visibility: "visible" })
			/* the charge */
			.fromTo(
				burn,
				{ opacity: 0 },
				{ duration: pop, ease: "power2.in", opacity: 0.12 },
				0
			)
			/* the pop */
			.call(() => playSfx("shutter"), [], pop)
			.fromTo(
				white,
				{ "--flash-r": "70%", opacity: 0 },
				{ duration: 0.06, ease: "power2.out", opacity: 0.5 },
				pop
			)
			.to(burn, { duration: 0.08, opacity: 0.45 }, pop)
			.set(streak, { opacity: 0.35, scaleX: 0.2 }, pop)
			.to(streak, { duration: 0.4, ease: "expo.out", scaleX: 1.1 }, pop)
			/* the bloom draws straight back in, then the burn lingers and fades */
			.to(
				white,
				{ "--flash-r": "14%", duration: 0.7, ease: "power3.out" },
				pop + 0.06
			)
			.to(white, { duration: 0.7, ease: "power2.out", opacity: 0 }, pop + 0.06)
			.to(streak, { duration: 0.5, ease: "power2.out", opacity: 0 }, pop + 0.06)
			.to(burn, { duration: 1.5, ease: "power2.out", opacity: 0 }, pop + 0.1)
			.set(flash, { visibility: "hidden" });
	};

	ScrollTrigger.create({
		onEnter: fire,
		onEnterBack: fire,
		trigger: panel,
		...at(along, along ? FLASH_AT.sideways : FLASH_AT.stacked),
	});
};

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
							<span className="mark a-pencil">strip</span>
							<span className="note">from delhi, with good coffee</span>
						</p>
						<h1 className="statement" data-hero-title="" id="hero-name">
							{PERSON.name}, {PERSON.role}.
						</h1>
						<p className="lede" data-hero-sub="">
							based in delhi, building products from idea to production.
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
					{HERO?.video && HERO.image ? (
						<DragPhoto
							alt={`${HERO.title}, ${HERO.summary}`}
							caption={
								<>
									<a className="ln a-projects" href={HERO.href}>
										{HERO.title}
									</a>{" "}
									/ {HERO.summary}
								</>
							}
							poster={HERO.image}
							ratio={HERO_RATIO}
							video={HERO.video}
						/>
					) : null}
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
						{WORDS.map((word) => (
							<li className="s-word-mask" key={word}>
								<span data-strip-word="">{word}</span>
							</li>
						))}
					</ul>
					<ReelCycle />
				</StripArea>

				<WorkTabs github={github} />

				<HomeBuilds />

				<StripArea
					area="about"
					aria-labelledby="contact-title"
					className="s-contact"
					label="about"
					note="early-stage engineer + problem solver"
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

				<StripArea
					area="pencil"
					aria-labelledby="outro-title"
					className="s-outro"
					label="contact"
				>
					<h2 className="statement" data-flash-target="" id="outro-title">
						let's have a chat
					</h2>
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
			</Sideways>

			{/* the camera flash, over everything while it fires */}
			<div aria-hidden="true" className="s-flash" data-flash="">
				<span className="s-flash-white" data-flash-white="" />
				<span className="s-flash-burn" data-flash-burn="" />
				<span className="s-flash-streak" data-flash-streak="" />
			</div>
		</div>
	);
}
