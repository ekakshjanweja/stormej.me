import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { YearGraph } from "@/components/home/year-graph";
import { Clock } from "@/components/site/clock";
import { PostLayout } from "@/components/site/post-layout";
import { mailTo, resume } from "@/lib/constants/links";
import { ELSEWHERE } from "@/lib/elsewhere";
import { TROVE_ENABLED } from "@/lib/trove-config";

export const metadata: Metadata = {
	alternates: { canonical: "/about" },
	description:
		"early-stage engineer building products from idea to production. mobile engineer at bullzeye.",
	title: "about",
};

/** outside links open in a new tab; mailto hands off to the mail app */
function Ext({ children, href }: { children: ReactNode; href: string }) {
	if (href.startsWith("mailto:")) {
		return (
			<a className="ln" href={href}>
				{children}
			</a>
		);
	}
	return (
		<a className="ln" href={href} rel="noopener noreferrer" target="_blank">
			{children}
		</a>
	);
}

/** links within the site */
function Int({ children, href }: { children: ReactNode; href: string }) {
	return (
		<Link className="ln" href={href}>
			{children}
		</Link>
	);
}

/**
 * A one-page letter: who i am, what i've built, how to reach me. Stands
 * alone without the navbar or footer (components/site-chrome.tsx). Header,
 * body and footer share one reading column so their edges line up.
 */
/**
 * a one-page letter: who i am, what i've built, how to reach me. the same
 * page as every other long one, with the about ink
 */
export default function AboutPage() {
	return (
		<PostLayout
			area="about"
			areaHref="/#about"
			areaLabel="about"
			end={[
				{
					href: mailTo,
					kicker: "the fastest way to reach me",
					title: "jekaksh@gmail.com",
				},
				{ href: "/", kicker: "the rest of the site", title: "the front page" },
			]}
			facts={[
				{ label: "based in", value: "new delhi" },
				{ label: "local time", value: <Clock /> },
				{
					label: "elsewhere",
					value: (
						<span className="fact-links">
							{ELSEWHERE.map((place) => (
								<a
									className="ln"
									href={place.href}
									key={place.label}
									rel="noopener noreferrer"
									target="_blank"
								>
									{place.label}
								</a>
							))}
							<a
								className="ln"
								href={resume}
								rel="noopener noreferrer"
								target="_blank"
							>
								resume
							</a>
						</span>
					),
				},
			]}
			lede={
				<>
					early-stage engineer taking products from idea to production, simple
					and fast. currently a mobile engineer at{" "}
					<Ext href="https://bullzeyegolf.com/">bullzeye</Ext>.
				</>
			}
			meta={["new delhi, ist"]}
			title="ekaksh janweja"
		>
			<ul>
				<li>
					at bullzeye i build spatial capture and geometry systems on iphone
					lidar: depth, alignment and confidence for physical-world
					applications.
				</li>
				<li>
					at <Ext href="https://www.fpvlabs.ai/">fpv labs</Ext> i built flutter
					apps with arkit and arcore, plus multipart upload pipelines for field
					data capture on ios and android.
				</li>
				<li>
					worked on{" "}
					<Ext href="https://arxiv.org/abs/2605.05945">mobileego anywhere</Ext>,
					open infrastructure and a 200-hour dataset for long horizon egocentric
					video on commodity phones.
				</li>
				<li>
					as founding mobile engineer at{" "}
					<Ext href="https://digitaldomi.com/">digital domi</Ext> i led mobile
					from scratch in flutter.
				</li>
			</ul>

			<p>
				i write about what i learn building things: making{" "}
				<Int href="/blog/large-file-upload-system-flutter">
					large uploads reliable in flutter
				</Int>{" "}
				across flaky networks and background execution, and{" "}
				<Int href="/blog/mobile-ar-recorder-end-to-end">
					a mobile ar recorder end to end
				</Int>
				, from deterministic sampling to multipart uploads.
			</p>

			<p>
				outside work i build small products:{" "}
				<Ext href="https://burrow.ekaksh.in">burrow</Ext>, a menu bar app that
				cleans your mac and backs it up to a homelab over ssh,{" "}
				<Ext href="https://aarthiqai.com">aarthiq</Ext>, an ai advisor for
				planning a home loan, and{" "}
				<Ext href="https://pub.dev/packages/better_auth_flutter">
					better-auth-flutter
				</Ext>
				, a flutter client for better-auth.
				{TROVE_ENABLED ? (
					<>
						{" "}
						<Int href="/trove">trove</Int> is the flutter stuff i actually use,
						one file per component.
					</>
				) : null}
			</p>

			<p>
				before that i interned at{" "}
				<Ext href="https://www.getmerlin.in/">merlin</Ext>, building features
				for its flutter app,{" "}
				<Ext href="https://teamblackbox.in/">team black box</Ext>, across ui,
				nlp and geo features, and <Ext href="https://www.zuai.co/">zuai</Ext>,
				my first internship.
			</p>

			<YearGraph />
		</PostLayout>
	);
}
