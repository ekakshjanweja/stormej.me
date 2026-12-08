import { SiteFooter, SiteHeader } from "@stormej/design/chrome";
import { SITE_BRAND, SITE_NAV } from "@stormej/design/nav";
import Image from "next/image";
import { ModeToggle } from "@/components/mode-toggle";
import { withBase } from "@/lib/base";
import { ARCHIVED, EXPERIMENTS } from "@/lib/experiments";
import { LINKS, PERSON, SITE } from "@/lib/profile";

/* the lab sits under stormej.me/experiments; the nav's pages are the main
   site's */
const onSite = (href: string) => `${SITE}${href === "/" ? "" : href}`;

export default function Lab() {
	return (
		<>
			<SiteHeader
				actions={<ModeToggle />}
				brand={SITE_BRAND}
				items={SITE_NAV}
				resolve={onSite}
			/>
			<main className="lab">
				<section aria-labelledby="lab-title" className="lab-intro">
					<h1 id="lab-title">
						the lab
						<span aria-hidden="true" className="sj-stop" />
					</h1>
					<p>
						experiments in how this portfolio could feel. each one borrows the
						bones of a site i like and dresses them in mine: sage paper, serif
						headlines, lowercase everything. one is live; the rest are archived.
						none of them are the site yet.
					</p>
				</section>

				<ol className="lab-list">
					{EXPERIMENTS.map((experiment, index) => (
						<li className="lab-row" key={experiment.slug}>
							<a className="lab-link" href={withBase(experiment.href)}>
								<span aria-hidden="true" className="lab-index">
									{String(index + 1).padStart(2, "0")}
								</span>
								<span className="lab-title">{experiment.title}</span>
								<span aria-hidden="true" className="lab-arrow">
									→
								</span>
								<span className="lab-summary">{experiment.summary}</span>
								<span aria-hidden="true" className="lab-cover">
									<Image
										alt=""
										height={240}
										src={withBase(experiment.image)}
										width={180}
									/>
								</span>
							</a>
							<div className="lab-meta">
								<nav
									aria-label={`${experiment.title} pages`}
									className="lab-pages"
								>
									<ul>
										{experiment.pages.map((page) => (
											<li key={page.href}>
												<a href={withBase(page.href)}>{page.label}</a>
											</li>
										))}
									</ul>
								</nav>
								<p className="lab-after">
									after{" "}
									<a
										href={experiment.after.href}
										rel="noopener noreferrer"
										target="_blank"
									>
										{experiment.after.label}
										<span className="sr-only"> (opens in a new tab)</span>
									</a>
								</p>
							</div>
						</li>
					))}
				</ol>

				<section aria-labelledby="lab-archived" className="lab-archive">
					<h2 className="lab-archive-title" id="lab-archived">
						archived
					</h2>
					<ul className="lab-list">
						{ARCHIVED.map((experiment) => (
							<li className="lab-row lab-row-archived" key={experiment.slug}>
								<div className="lab-link">
									<span aria-hidden="true" className="lab-index">
										—
									</span>
									<h3 className="lab-title">{experiment.title}</h3>
									<span className="lab-status">not live</span>
									<p className="lab-summary">{experiment.summary}</p>
								</div>
								<div className="lab-meta">
									<p className="lab-after">
										after{" "}
										<a
											href={experiment.after.href}
											rel="noopener noreferrer"
											target="_blank"
										>
											{experiment.after.label}
											<span className="sr-only"> (opens in a new tab)</span>
										</a>
									</p>
								</div>
							</li>
						))}
					</ul>
				</section>
			</main>
			<SiteFooter
				brand={SITE_BRAND}
				end={
					<ul className="sj-slashes">
						<li>
							<a
								href={LINKS.instagram}
								rel="noopener noreferrer"
								target="_blank"
							>
								@stormej.studio
								<span className="sr-only">
									{" "}
									on instagram (opens in a new tab)
								</span>
							</a>
						</li>
					</ul>
				}
				middle={
					<ul className="sj-slashes">
						<li>{PERSON.location}</li>
						<li>lab</li>
					</ul>
				}
				resolve={onSite}
			/>
		</>
	);
}
