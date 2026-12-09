"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect } from "react";
import { SfxControl } from "@/components/sfx";
import { ThemeButton } from "@/components/theme-button";
import { withBase } from "@/lib/base";
import { LINKS } from "@/lib/profile";
import { gsap, reducedMotion, SIDEWAYS } from "../_lib/gsap";
import { currentFor, PAGES } from "../_lib/pages";
import { EmailPopover } from "./email-popover";
import { ExternalLink } from "./external-link";
import { MobileMenu } from "./mobile-menu";
import { PageLink } from "./page-link";
import { StripLink } from "./strip-link";

/* one turbulence filter, shared: whichever link is hovered borrows it while
   its displacement settles from 40 to 0 */
const WOBBLE_ID = "strip-wobble";

function Wobble() {
	return (
		<svg aria-hidden="true" className="sr-only" focusable="false">
			<filter id={WOBBLE_ID}>
				<feTurbulence
					baseFrequency="0.01 0.7"
					numOctaves="1"
					result="noise"
					type="fractalNoise"
				/>
				<feDisplacementMap
					in="SourceGraphic"
					in2="noise"
					scale="0"
					xChannelSelector="R"
					yChannelSelector="G"
				/>
			</filter>
		</svg>
	);
}

const wobble = (link: HTMLElement) => {
	if (reducedMotion()) {
		return;
	}
	const map = document.querySelector(`#${WOBBLE_ID} feDisplacementMap`);
	link.style.filter = `url(#${WOBBLE_ID})`;
	gsap.fromTo(
		map,
		{ attr: { scale: 40 } },
		{
			attr: { scale: 0 },
			duration: 0.7,
			ease: "power2.out",
			onComplete: () => {
				link.style.filter = "";
			},
			overwrite: true,
		}
	);
};

/* stacked, the chrome steps aside once you're past this and heading down */
const AWAY_AFTER_PX = 80;
/* a scroll this small either way changes nothing, so a resting thumb
   doesn't flicker it */
const AWAY_SLOP_PX = 6;

/** stacked, the page runs under the nav and the look picker, so they slide
    away while you read down and come back the moment you scroll up.
    sideways, the panels leave room for them and they stay put */
const useChromeAway = () => {
	useEffect(() => {
		const root = document.documentElement;
		const media = window.matchMedia(SIDEWAYS);
		let last = window.scrollY;
		const update = () => {
			const y = window.scrollY;
			if (media.matches || y < AWAY_AFTER_PX) {
				delete root.dataset.chromeAway;
			} else if (y - last > AWAY_SLOP_PX) {
				root.dataset.chromeAway = "";
			} else if (last - y > AWAY_SLOP_PX) {
				delete root.dataset.chromeAway;
			} else {
				return;
			}
			last = y;
		};
		window.addEventListener("scroll", update, { passive: true });
		media.addEventListener("change", update);
		return () => {
			window.removeEventListener("scroll", update);
			media.removeEventListener("change", update);
			delete root.dataset.chromeAway;
		};
	}, []);
};

export function Nav() {
	useChromeAway();
	const pathname = usePathname();

	const onPageEnter = useCallback(
		(event: React.PointerEvent<HTMLAnchorElement>) => {
			wobble(event.currentTarget);
		},
		[]
	);

	/* stormej.me's masthead: the unchanged logo tile and wordmark, the pages
	   on their inks in the mono, the light and dark switch */
	return (
		<header className="nav" data-site-header>
			<Wobble />
			<StripLink
				aria-label="stormej, home"
				className="nav-logo"
				data-cursor="nav"
				data-site-brand
				href="/strip"
				label="home"
			>
				<Image
					alt=""
					height={30}
					loading="eager"
					src={withBase("/stormej.png")}
					unoptimized
					width={30}
				/>
				<span className="nav-wordmark">stormej</span>
			</StripLink>

			<nav aria-label="pages" className="nav-pages">
				{PAGES.map((page) => (
					<PageLink
						aria-current={currentFor(pathname, page.href)}
						className={`a-${page.area}`}
						data-cursor="nav"
						href={page.href}
						key={page.href}
						label={page.label}
						onPointerEnter={onPageEnter}
					>
						{page.label}
					</PageLink>
				))}
			</nav>

			<div className="nav-tools">
				<SfxControl />
				<nav aria-label="elsewhere" className="nav-social">
					<ExternalLink data-cursor="nav" href={LINKS.github}>
						github
					</ExternalLink>
					<ExternalLink data-cursor="nav" href={LINKS.linkedin}>
						linkedin
					</ExternalLink>
					<EmailPopover />
				</nav>
				<ThemeButton />
				<MobileMenu pathname={pathname} />
			</div>
		</header>
	);
}
