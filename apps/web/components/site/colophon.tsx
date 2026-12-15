import { AREAS } from "@stormej/design/areas";
import { Link } from "@/components/site/link";
import {
	github,
	instagram,
	linkedin,
	mailTo,
	xDotCom,
} from "@/lib/constants/links";
import { TROVE_ENABLED } from "@/lib/trove-config";
import { Clock } from "./clock";
import { Snake } from "./snake";
import { TintSwitch } from "./tint-switch";

const index = [
	...AREAS.filter((area) => TROVE_ENABLED || area.id !== "trove").map(
		(area) => ({
			className: `a-${area.id}`,
			href: area.href,
			label: area.id === "publication" ? "publications" : area.label,
		})
	),
	{ className: "a-pencil", href: "/gear", label: "gear" },
	{ className: "a-pencil", href: "/brand", label: "brand" },
];

/** where else to find me; every one but email opens in a new tab */
const ELSEWHERE = [
	{ href: mailTo, label: "email" },
	{ href: github, label: "github" },
	{ href: linkedin, label: "linkedin" },
	{ href: instagram, label: "instagram" },
	{ href: xDotCom, label: "x" },
];

/** the real single keys (components/site/site-header.tsx) */
const KEYS = [
	{ key: "h", label: "home" },
	{ key: "w", label: "work" },
	{ key: "p", label: "projects" },
	{ key: "b", label: "blog" },
	...(TROVE_ENABLED ? [{ key: "v", label: "trove" }] : []),
	{ key: "a", label: "about" },
	{ key: "g", label: "gear" },
	{ key: "t", label: "theme" },
	{ key: "r", label: "resume" },
	{ key: "s", label: "search" },
	{ key: "?", label: "this list" },
];

/** the keys sheet's id; `?` in site-header.tsx toggles it */
export const KEYS_ID = "keys";

/* the site launches in 2027, so the fine print never says less */
const LAUNCH_YEAR = 2027;

/** the footer, set like a book's colophon: the mark, an index of every
    part, where else to find me and new delhi time. the keys open as a
    sheet from a button here or from `?` anywhere (site-header.tsx). the
    fine print sits on a quiet last line */
export function Colophon() {
	return (
		<footer className="wrap cols colophon">
			<div className="colo-mark">
				<Link aria-label="stormej, home" className="brand" href="/">
					<span aria-hidden="true" className="brand-mark" />
					<span className="wordmark">stormej</span>
				</Link>
				<p>founding engineer, building products from idea to production.</p>
			</div>
			<nav aria-labelledby="colo-index" className="colo-index">
				<h2 className="colo-h" id="colo-index">
					index
				</h2>
				<ul>
					{index.map((item) => (
						<li key={item.href}>
							<Link className={item.className} href={item.href}>
								<span className="mark">{item.label}</span>
							</Link>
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
				<p>
					new delhi, <Clock />
				</p>
				<button className="keys-open" popoverTarget={KEYS_ID} type="button">
					<kbd>?</kbd> keyboard shortcuts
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
			<Snake />
			<div className="colo-base">
				<p className="colo-small">
					<span>
						© {Math.max(new Date().getFullYear(), LAUNCH_YEAR)} ekaksh janweja
					</span>
					<Link href="/privacy">privacy</Link>
					<Link href="/terms">terms</Link>
					<Link href="/vault">vault</Link>
				</p>
				<TintSwitch />
			</div>
		</footer>
	);
}
