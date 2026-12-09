import { AREAS } from "@stormej/design/areas";
import Link from "next/link";
import {
	github,
	instagram,
	linkedin,
	mailTo,
	xDotCom,
} from "@/lib/constants/links";
import { TROVE_ENABLED } from "@/lib/trove-config";
import { Clock } from "./clock";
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
];

/** the footer, set like a book's colophon: the mark, an index of every
    part, where else to find me, what it's set in, new delhi time and the
    keys. the fine print and the paper's tint sit on a quiet last line */
export function Colophon() {
	return (
		<footer className="wrap cols colophon">
			<div className="colo-mark">
				<Link aria-label="stormej, home" className="brand" href="/">
					<span aria-hidden="true" className="brand-mark" />
					<span className="wordmark">stormej</span>
				</Link>
				<p>early-stage engineer, building products from idea to production.</p>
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
				<h2 className="colo-h">colophon</h2>
				<p>
					set in erode, stormej sans and fragment mono. one ink for each part of
					the site.
				</p>
				<p>
					new delhi, <Clock />
				</p>
				<ul aria-label="keyboard shortcuts" className="keys">
					{KEYS.map((item) => (
						<li key={item.key}>
							<kbd>{item.key}</kbd> {item.label}
						</li>
					))}
				</ul>
			</div>
			<div className="colo-base">
				<p className="colo-small">
					<span>© {new Date().getFullYear()} ekaksh janweja</span>
					<Link href="/privacy">privacy</Link>
					<Link href="/terms">terms</Link>
					<Link href="/vault">vault</Link>
				</p>
				<div className="colo-settings">
					<TintSwitch />
				</div>
			</div>
		</footer>
	);
}
