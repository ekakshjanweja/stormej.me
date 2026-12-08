import { SiteFooter } from "@stormej/design/chrome";
import { SITE_BRAND } from "@stormej/design/nav";
import { Lock } from "lucide-react";
import Link from "next/link";
import { getGithubContributions } from "@/lib/contributions";
import { FooterClock } from "./footer-clock";

/** how many of the latest days the strip above the footer shows */
const STRIP_DAYS = 56;

/* the last weeks of github activity, oldest first; none when github is
   down, and the footer simply goes without its strip */
async function recentDays(): Promise<number[]> {
	try {
		const { contributions } = await getGithubContributions();
		const today = new Date().toISOString().slice(0, 10);
		/* the api lists years newest first, days oldest first within one */
		return contributions
			.filter((day) => day.date <= today)
			.sort((a, b) => a.date.localeCompare(b.date))
			.slice(-STRIP_DAYS)
			.map((day) => day.level);
	} catch {
		return [];
	}
}

export default async function Footer() {
	const days = await recentDays();

	return (
		<SiteFooter
			brand={SITE_BRAND}
			days={days}
			end={
				<ul className="sj-slashes">
					<li>© {new Date().getFullYear()}</li>
					<li>
						<Link aria-label="Open vault" className="sj-quiet" href="/vault">
							<Lock aria-hidden className="inline size-3.5" />
						</Link>
					</li>
					{/* the experiments only open on a desktop (a wide screen and a
					    mouse), so anywhere else there's no link to them. the lab is a
					    separate app behind the /experiments/* rewrite, so a plain
					    link and a full page load, not next/link */}
					<li className="hidden min-[1200px]:pointer-fine:list-item">
						<a className="sj-quiet" href="/experiments/lab">
							experiments
						</a>
					</li>
				</ul>
			}
			linkAs={Link}
			middle={
				<ul className="sj-slashes">
					<li>new delhi</li>
					<li>
						<FooterClock />
					</li>
				</ul>
			}
		/>
	);
}
