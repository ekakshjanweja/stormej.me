import { AREAS } from "@stormej/design/areas";
import Image from "next/image";
import Link from "next/link";
import { github } from "@/lib/constants/links";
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
    part, what it's set in, new delhi time and the keys */
export function Colophon() {
	return (
		<footer className="wrap cols colophon">
			<div className="colo-mark">
				<Link aria-label="stormej, home" className="brand" href="/">
					<Image alt="" height={30} src="/stormej.png" unoptimized width={30} />
					<span className="wordmark">stormej</span>
				</Link>
				<p>© {new Date().getFullYear()} ekaksh janweja</p>
				<p className="colo-small">
					<a href={github} rel="noopener noreferrer" target="_blank">
						github
					</a>
					{/* the lab is a separate app behind the /experiments rewrite,
					    so a plain link and a full page load. the footer is the same
					    at every width: on a phone the lab says what it needs */}
					<a href="/experiments/lab">experiments</a>
					<Link href="/privacy">privacy</Link>
					<Link href="/terms">terms</Link>
					<Link href="/vault">vault</Link>
				</p>
				<TintSwitch />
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
			<div className="colo-note">
				<h2 className="colo-h">colophon</h2>
				<p>
					set in erode, schibsted grotesk and fragment mono. one ink for each
					part of the site.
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
		</footer>
	);
}
