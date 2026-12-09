import { AREAS } from "@stormej/design/areas";
import Image from "next/image";
import { LAB_INDEX, withBase } from "@/lib/base";
import { HOME, LINKS, SITE } from "@/lib/profile";
import { Clock } from "./clock";
import { TintSwitch } from "./tint-switch";

const index = [
	...AREAS.map((area) => ({
		className: `a-${area.id}`,
		href: `${SITE}${area.href}`,
		label: area.id === "publication" ? "publications" : area.label,
	})),
	{ className: "a-pencil", href: `${SITE}/gear`, label: "gear" },
];

/** the single keys LabHeader answers, as the main site lists them */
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

/** the main site's colophon (apps/web/components/site/colophon.tsx), with
    plain links back to stormej.me */
export function LabFooter() {
	return (
		<footer className="wrap cols colophon">
			<div className="colo-mark">
				<a aria-label="stormej, home" className="brand" href={HOME}>
					<Image
						alt=""
						height={30}
						src={withBase("/stormej.png")}
						unoptimized
						width={30}
					/>
					<span className="wordmark">stormej</span>
				</a>
				<p>© {new Date().getFullYear()} ekaksh janweja</p>
				<p className="colo-small">
					<a href={LINKS.github} rel="noopener noreferrer" target="_blank">
						github
					</a>
					<a href={withBase(LAB_INDEX)}>experiments</a>
					<a href={`${SITE}/privacy`}>privacy</a>
					<a href={`${SITE}/terms`}>terms</a>
					<a href={`${SITE}/vault`}>vault</a>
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
							<a className={item.className} href={item.href}>
								<span className="mark">{item.label}</span>
							</a>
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
