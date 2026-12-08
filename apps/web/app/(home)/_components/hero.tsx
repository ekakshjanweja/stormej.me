"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { cal, resume } from "@/lib/constants/links";
import SocialLinks from "./social-links";

/* small pill buttons: a solid one to book a call, a quiet outlined one for
   the resume. the arrow nudges toward its corner on hover, a press dips the
   button a touch */
const primaryAction = "sj-btn sj-btn-go";
const secondaryAction = "sj-btn";

/* one plain string: the intro scrambles it in as text */
const FOCUS = "product / mobile / ai";
/* the square is the full stop */
const HEADLINE =
	"early-stage engineer building products from idea to production";
const SUBLINE =
	"i work across product, and engineering to turn messy ideas into fast, polished software that people actually use.";

const trackCal = () =>
	track("cta_clicked", { location: "hero", target: "cal" });
const trackResume = () =>
	track("cta_clicked", { location: "hero", target: "resume" });

export default function Hero() {
	return (
		<section
			aria-labelledby="hero-heading"
			className="home-hero pt-12 sm:pt-20"
			data-cursor-anchor="hero"
		>
			<p className="hero-eyebrow sj-meta mb-6">{FOCUS}</p>

			<h1 className="sj-head max-w-[18ch]" id="hero-heading">
				{HEADLINE}
				<span aria-hidden="true" className="sj-stop" />
			</h1>

			<p className="sj-sub mt-6">{SUBLINE}</p>

			<div className="mt-10 flex flex-col gap-6 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
				<div className="flex flex-wrap items-center gap-3">
					<Link
						className={primaryAction}
						href={cal}
						onClick={trackCal}
						rel="noopener noreferrer"
						target="_blank"
					>
						get in touch
						<ArrowUpRight aria-hidden />
					</Link>
					<Link
						className={secondaryAction}
						href={resume}
						onClick={trackResume}
						rel="noopener noreferrer"
						target="_blank"
					>
						resume
						<ArrowUpRight aria-hidden />
					</Link>
				</div>
				<SocialLinks />
			</div>
		</section>
	);
}
