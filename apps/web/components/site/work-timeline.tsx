import type { CSSProperties } from "react";
import { Link } from "@/components/site/link";
import type { WorkListItem } from "@/lib/work";
import { shortWorkName, workMonths, workYears } from "@/lib/work-format";
import { workScreens } from "@/lib/work-screens";
import { RoleScreens, WorkRows } from "./lists";
import { Plate, PlateImage } from "./plate";
import { TeamMark } from "./team-mark";

const PHONE = 1170 / 2532;

/* the work index: the role that's running now as a spread, then every role
   as a bar on one axis of years, each placed by its own dates */

/** the role held now, large: what it is on the left of a mat in the work
    ink, its app's two screens running off the mat's foot on the right */
function CurrentRole({ item }: { item: WorkListItem }) {
	return (
		<Link className="now-role" href={item.url}>
			<div className="now-role-text">
				<p className="now-role-when">
					{workYears(item.startDate, item.endDate)}
				</p>
				<h2 className="now-role-name">
					<span className="hl">{shortWorkName(item.title)}</span>
				</h2>
				<p className="now-role-role">{item.role}</p>
				<p className="now-role-desc">{item.description}</p>
				<p className="now-role-go">
					the case study{" "}
					<span aria-hidden="true" className="go-arrow">
						→
					</span>
				</p>
			</div>
			<div className="now-role-screens">
				{workScreens(item.slug).map((screen) => (
					<Plate aspect={PHONE} key={screen.caption}>
						<PlateImage
							alt={screen.alt}
							priority
							sizes="(max-width: 900px) 40vw, 260px"
							src={screen.src}
						/>
					</Plate>
				))}
			</div>
		</Link>
	);
}

/** where a date falls between the first year's january and the last one's
    december, 0 to 1 */
const placeOn =
	(firstYear: number, years: number) =>
	(date: Date): number => {
		const start = Date.UTC(date.getUTCFullYear(), 0, 1);
		const end = Date.UTC(date.getUTCFullYear() + 1, 0, 1);
		const intoYear = (date.getTime() - start) / (end - start);
		return (date.getUTCFullYear() - firstYear + intoYear) / years;
	};

export function WorkTimeline({
	items,
	now,
}: {
	items: WorkListItem[];
	/** when the page was made, so the server and the browser agree on it */
	now: Date;
}) {
	if (items.length === 0) {
		return (
			<div className="wrap">
				<WorkRows items={items} />
			</div>
		);
	}
	const current = items.find((item) => !item.endDate);
	const firstYear = Math.min(
		...items.map((item) => item.startDate.getUTCFullYear())
	);
	const years = Array.from(
		{ length: now.getUTCFullYear() - firstYear + 1 },
		(_, index) => firstYear + index
	);
	const place = placeOn(firstYear, years.length);
	return (
		<div className="wrap a-work">
			{current ? <CurrentRole item={current} /> : null}
			<section
				aria-label="every role, by date"
				className="axis"
				style={{ "--years": years.length } as CSSProperties}
			>
				{/* a phone has no room for years beside the words: the whole span is
				    one chart above them */}
				<div aria-hidden="true" className="axis-chart">
					{items.map((item) => {
						const from = place(item.startDate);
						return (
							<div
								className="chart-role"
								data-early={from < 0.5 ? "" : undefined}
								key={item.slug}
								style={
									{
										"--from": from,
										"--span": place(item.endDate ?? now) - from,
									} as CSSProperties
								}
							>
								<span className="axis-bar" />
								<span className="chart-name">
									{shortWorkName(item.title).split(" (")[0]}
								</span>
							</div>
						);
					})}
				</div>
				<div aria-hidden="true" className="axis-years">
					<div className="axis-years-in">
						{years.map((year) => (
							<span key={year}>{year}</span>
						))}
					</div>
				</div>
				<ol className="axis-roles">
					{items.map((item) => {
						const from = place(item.startDate);
						const to = place(item.endDate ?? now);
						return (
							<li key={item.slug}>
								<Link
									className="axis-role"
									data-early={from < 0.5 ? "" : undefined}
									href={item.url}
								>
									<span className="axis-text">
										<span className="axis-name">
											<TeamMark logo={item.logo} />
											<span className="ln">{shortWorkName(item.title)}</span>
										</span>
										<span className="axis-meta">
											{item.role}
											<span className="axis-years-said">
												, {workYears(item.startDate, item.endDate)}
											</span>
										</span>
										<span className="axis-desc">
											{item === current ? item.subtitle : item.description}
										</span>
									</span>
									<span aria-hidden="true" className="axis-track">
										<span
											className="axis-bar"
											data-now={item.endDate ? undefined : ""}
											style={
												{
													"--from": from,
													"--span": to - from,
												} as CSSProperties
											}
										/>
										<span
											className="axis-when"
											style={
												{ "--from": from, "--span": to - from } as CSSProperties
											}
										>
											{workMonths(item.startDate, item.endDate)}
										</span>
									</span>
									<RoleScreens slug={item.slug} />
								</Link>
							</li>
						);
					})}
				</ol>
			</section>
		</div>
	);
}
