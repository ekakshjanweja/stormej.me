import type { Area } from "@stormej/design/areas";
import type { ReactNode } from "react";
import { DrawOn } from "./draw-on";

/** the top of an index page: the area's mark and a count in the margin,
    a serif title and a line in the measure */
export function PageHead({
	area,
	label,
	lede,
	note,
	title,
}: {
	area: Area;
	label: string;
	lede?: ReactNode;
	note?: ReactNode;
	title: ReactNode;
}) {
	return (
		<header className={`wrap cols page-head a-${area}`}>
			<DrawOn />
			<div className="area-side draw">
				<div className="area-side-in">
					<span className="mark">{label}</span>
					{note ? <p className="note">{note}</p> : null}
				</div>
			</div>
			<div className="area-body">
				<h1 className="page-title">{title}</h1>
				{lede ? <p className="post-lede">{lede}</p> : null}
			</div>
		</header>
	);
}

/** a section of an index page under its head */
export function PageSection({
	area,
	children,
	label,
	title,
	wide = false,
}: {
	area: Area;
	children: ReactNode;
	/** a quiet label in the margin, e.g. "archived" */
	label?: string;
	title?: ReactNode;
	wide?: boolean;
}) {
	const className = [
		"wrap",
		"cols",
		"page-section",
		`a-${area}`,
		wide && "area-wide",
	]
		.filter(Boolean)
		.join(" ");
	return (
		<section aria-label={label} className={className}>
			<div className="area-side">
				{label ? <p className="note">{label}</p> : null}
			</div>
			<div className="area-body">
				{title ? <h2 className="area-title">{title}</h2> : null}
				{children}
			</div>
		</section>
	);
}
