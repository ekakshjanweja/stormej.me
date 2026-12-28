import { AREAS, NAV_AREAS } from "@stormej/design/areas";
import { HOME, LINKS, PERSON, SITE } from "@/lib/strip/profile";
import { Clock } from "./clock";
import { TintSwitch } from "./tint-switch";

/** what the header, on screen beside it, doesn't already offer */
const index = [
	...AREAS.filter((area) => !NAV_AREAS.includes(area.id)).map((area) => ({
		className: `a-${area.id}`,
		href: `${SITE}${area.href}`,
		label: area.id === "publication" ? "publications" : area.label,
	})),
	{ className: "a-pencil", href: `${SITE}/gear`, label: "gear" },
	{ className: "a-pencil", href: `${SITE}/brand`, label: "brand" },
];

/** where else to find me; every one but email opens in a new tab */
const ELSEWHERE = [
	{ href: `mailto:${PERSON.email}`, label: "email" },
	{ href: LINKS.github, label: "github" },
	{ href: LINKS.linkedin, label: "linkedin" },
	{ href: LINKS.instagram, label: "instagram" },
	{ href: LINKS.x, label: "x" },
];

/** the single keys StripHeader answers, as the main site lists them */
const KEYS = [
	{ key: "h", label: "home" },
	{ key: "w", label: "work" },
	{ key: "p", label: "projects" },
	{ key: "b", label: "blog" },
	{ key: "v", label: "trove" },
	{ key: "a", label: "about" },
	{ key: "g", label: "gear" },
	{ key: "t", label: "theme" },
	{ key: "r", label: "resume" },
];

const KEYS_ID = "keys";

/* the site launches in 2027, so the fine print never says less */
const LAUNCH_YEAR = 2027;

/** the main site's colophon (apps/web/components/site/colophon.tsx), with
    plain links back to stormej.me */
export function StripFooter() {
	return (
		<footer className="wrap cols colophon">
			<div className="colo-mark">
				<a aria-label="stormej, home" className="brand" href={HOME}>
					<span aria-hidden="true" className="brand-mark" />
					<span className="wordmark">stormej</span>
				</a>
			</div>
			<nav aria-labelledby="colo-index" className="colo-index">
				<h2 className="colo-h" id="colo-index">
					more
				</h2>
				<ul>
					{index.map((item) => (
						<li key={item.href}>
							<a className={item.className} href={item.href}>
								<span className="mark">{item.label}</span>
							</a>
						</li>
					))}
				</ul>
			</nav>
			<div className="colo-elsewhere">
				<h2 className="colo-h" id="colo-elsewhere">
					elsewhere
				</h2>
				<ul aria-labelledby="colo-elsewhere" className="colo-links">
					{ELSEWHERE.map((item) => {
						const external = item.href.startsWith("http");
						return (
							<li key={item.label}>
								<a
									href={item.href}
									rel={external ? "noopener noreferrer" : undefined}
									target={external ? "_blank" : undefined}
								>
									{item.label}
									{external ? (
										<span className="sr-only"> (opens in a new tab)</span>
									) : null}
								</a>
							</li>
						);
					})}
				</ul>
			</div>
			<div className="colo-note">
				{/* strip's only clock: its hero has no facts line */}
				<p>
					new delhi, <Clock />
				</p>
				<button className="keys-open" popoverTarget={KEYS_ID} type="button">
					keyboard shortcuts
				</button>
			</div>
			<div
				aria-labelledby="keys-h"
				className="keys-sheet"
				id={KEYS_ID}
				popover="auto"
				role="dialog"
			>
				<h2 className="colo-h" id="keys-h">
					keyboard shortcuts
				</h2>
				<ul className="keys">
					{KEYS.map((item) => (
						<li key={item.key}>
							<kbd>{item.key}</kbd> {item.label}
						</li>
					))}
				</ul>
			</div>
			<div className="colo-base">
				<p className="colo-small">
					<span>
						© {Math.max(new Date().getFullYear(), LAUNCH_YEAR)} ekaksh janweja
					</span>
					<a href={`${SITE}/privacy`}>privacy</a>
					<a href={`${SITE}/terms`}>terms</a>
					<a href={`${SITE}/vault`}>vault</a>
				</p>
				<TintSwitch />
			</div>
		</footer>
	);
}
