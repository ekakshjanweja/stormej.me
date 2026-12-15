import type { Area } from "@stormej/design/areas";
import type { ReactNode } from "react";

/** one part of a page: its ink mark and a line in the margin, the body
    beside it. `wide` puts the margin above and gives the body the full
    measure, for the wall and the films */
export function AreaSection({
	area,
	children,
	id,
	label,
	note,
	title,
	wide = false,
}: {
	area: Area;
	children: ReactNode;
	/** the anchor the contents and the thumb index jump to */
	id?: string;
	label: string;
	note?: ReactNode;
	/** a serif line over the body; omit when the body brings its own */
	title?: ReactNode;
	wide?: boolean;
}) {
	const headingId = id ? `${id}-h` : undefined;
	const className = ["wrap", "cols", "area", `a-${area}`, wide && "area-wide"]
		.filter(Boolean)
		.join(" ");
	return (
		<section
			aria-label={title ? undefined : label}
			aria-labelledby={title ? headingId : undefined}
			className={className}
			data-area={id ? "" : undefined}
			id={id}
		>
			<div className="area-side draw">
				<div className="area-side-in">
					<span className="mark">{label}</span>
					{note ? <p className="note">{note}</p> : null}
				</div>
			</div>
			<div className="area-body">
				{title ? (
					<h2 className="area-title" id={headingId}>
						{title}
					</h2>
				) : null}
				{children}
			</div>
		</section>
	);
}
