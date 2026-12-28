"use client";

import { useCallback, useRef } from "react";
import type { YearGraphData } from "@/components/home/year-graph";
import {
	LINKS,
	PERSON,
	PORTRAITS,
	PROJECTS,
	SITE,
	WORK,
} from "@/lib/strip/profile";
import { gsap, SplitText, scrollToY, useEntrance } from "../lib/gsap";
import { type Along, at } from "../lib/reveals";
import { INTRO_CARD, PRACTICE_CARD, STACK_CARD } from "./about-cards";
import { StripArea } from "./area";
import { EmailPopover } from "./email-popover";
import { ExternalLink } from "./external-link";
import { type FacePhoto, Faces, type Spot } from "./faces";
import { GithubActivity } from "./github-activity";
import { HeroReel } from "./hero-reel";
import { HomeBuilds, HomeMore } from "./home-more";
import { LiquidButton } from "./liquid-button";
import { Magnetic, MagneticFace } from "./magnetic";
import { PageLink } from "./page-link";
import { Sideways } from "./sideways";
import { WorkTabs } from "./work-tabs";
import { BlogPanel, PaperPanel, type StripWriting } from "./writing";

/* about's faces: three, scattered under its tag, in every layout. reached
   for, each opens a card of what the about page said */
const END_FACES: FacePhoto[] = [
	{ ...PORTRAITS.elevator, card: INTRO_CARD },
	{ ...PORTRAITS.shimla, card: PRACTICE_CARD },
	{ ...PORTRAITS.rooftop, card: STACK_CARD },
];
/* the faces scatter in a patch under the about tag (reading.css): six
   spots on a loose three by two grid, never close enough to overlap, and
   each visit deals three of them with their size and tilt */
const END_SPOTS: Spot[] = [
	{ size: 3.75, tilt: -7, x: 0, y: 0.4 },
	{ size: 3.5, tilt: 6, x: 4.4, y: 0 },
	{ size: 3.6, tilt: -4, x: 8.6, y: 0.8 },
	{ size: 3.5, tilt: 5, x: 0.6, y: 4.9 },
	{ size: 3.75, tilt: -5, x: 4.8, y: 4.3 },
	{ size: 3.4, tilt: 8, x: 8.9, y: 5.1 },
];

/* what i do: four words, each in a tab colour when it's reached for, and
   the things on the site that show it */
const SKILLS = [
	{
		area: "work",
		shown: ["bullzeye", "fpv-labs", "digital-domi"],
		word: "mobile",
	},
	{ area: "projects", shown: ["umber", "aarthiqai"], word: "ai" },
	{ area: "trove", shown: ["burrow", "umber"], word: "native" },
	{ area: "blog", shown: ["umber", "aarthiqai"], word: "full stack" },
] as const;

/** the name and page of a role or a project, and the tab it lives under */
const shownBy = (slug: string) => {
	const job = WORK.find((item) => item.slug === slug);
	if (job) {
		return { area: "work", href: job.href, name: job.company };
	}
	const project = PROJECTS.find((item) => item.slug === slug);
	return project
		? { area: "projects", href: project.href, name: project.title }
		: null;
};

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
				linesClass: "s-line",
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
};

export function Home({
	github,
	writing,
}: {
	github: YearGraphData | null;
	writing: StripWriting;
}) {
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
							<a className="ln a-about" href={LINKS.resume}>
								resume
							</a>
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
				>
					<h2 className="area-title" id="expert-title">
						<span className="hl">what i do</span>
					</h2>
					<ul className="s-words">
						{SKILLS.map(({ area, shown, word }) => (
							<li className={`s-word a-${area}`} key={word}>
								<span className="s-word-mask">
									<span data-strip-word="">{word}</span>
								</span>
								<span className="s-word-shown">
									{shown.map(shownBy).map((item) =>
										item ? (
											<PageLink
												className={`ln a-${item.area}`}
												href={item.href}
												key={item.name}
												label={item.name}
											>
												{item.name}
											</PageLink>
										) : null
									)}
								</span>
							</li>
						))}
					</ul>
				</StripArea>

				<WorkTabs />

				<HomeBuilds />

				<BlogPanel posts={writing.posts} />
				<PaperPanel paper={writing.paper} />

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
					<GithubActivity github={github} />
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
			>
				<h2 className="statement" id="outro-title">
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
		</div>
	);
}
