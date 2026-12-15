import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { loadYearGraph, YearGraph } from "@/components/home/year-graph";
import { Clock } from "@/components/site/clock";
import { Link } from "@/components/site/link";
import { PostLayout } from "@/components/site/post-layout";
import { mailTo, resume } from "@/lib/constants/links";
import { ELSEWHERE } from "@/lib/elsewhere";
import { pageHead } from "@/lib/head";
import { TROVE_ENABLED } from "@/lib/trove-config";

export const Route = createFileRoute("/_site/about")({
	component: AboutPage,
	head: () =>
		pageHead({
			description:
				"founding engineer building products from idea to production. right now at bullzeye, on iphone lidar.",
			path: "/about",
			title: "about",
		}),
	loader: async () => ({ year: await loadYearGraph() }),
});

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
function AboutPage() {
	const { year } = Route.useLoaderData();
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
					founding engineer. i take products from idea to production and try to
					keep them simple and fast. right now i'm at{" "}
					<Ext href="https://bullzeyegolf.com/">bullzeye</Ext>.
				</>
			}
			meta={["new delhi, ist"]}
			title="ekaksh janweja"
		>
			<ul>
				<li>
					at bullzeye i work on putting-green capture with iphone lidar. the app
					scans the green, decides whether the scan can be trusted, and only
					then works out the putting line.
				</li>
				<li>
					at <Ext href="https://www.fpvlabs.ai/">fpv labs</Ext> i built the
					flutter capture app on arkit and arcore, and the multipart upload
					pipeline that gets field data off the phone.
				</li>
				<li>
					i worked on{" "}
					<Ext href="https://arxiv.org/abs/2605.05945">mobileego anywhere</Ext>,
					a preprint on open infrastructure and a 200-hour dataset for long
					horizon egocentric video on commodity phones.
				</li>
				<li>
					i was the first mobile hire at{" "}
					<Ext href="https://digitaldomi.com/">digital domi</Ext> and built the
					flutter app from zero.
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
				<Ext href="https://www.getmerlin.in/">merlin</Ext> (features for its
				flutter app), <Ext href="https://teamblackbox.in/">team black box</Ext>{" "}
				(ui, nlp and geo features) and{" "}
				<Ext href="https://www.zuai.co/">zuai</Ext>, my first internship.
			</p>

			<YearGraph data={year} />
		</PostLayout>
	);
}
