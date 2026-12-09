import { AREAS } from "@stormej/design/areas";
import { HOME, LINKS, PERSON, SITE } from "@/lib/profile";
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

/** where else to find me; every one but email opens in a new tab */
const ELSEWHERE = [
	{ href: `mailto:${PERSON.email}`, label: "email" },
	{ href: LINKS.github, label: "github" },
	{ href: LINKS.linkedin, label: "linkedin" },
	{ href: LINKS.instagram, label: "instagram" },
	{ href: LINKS.x, label: "x" },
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
					<span aria-hidden="true" className="brand-mark" />
					<span className="wordmark">stormej</span>
				</a>
				<p>early-stage engineer, building products from idea to production.</p>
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
					<a href={`${SITE}/privacy`}>privacy</a>
					<a href={`${SITE}/terms`}>terms</a>
					<a href={`${SITE}/vault`}>vault</a>
				</p>
				<div className="colo-settings">
					<TintSwitch />
				</div>
			</div>
		</footer>
	);
}
