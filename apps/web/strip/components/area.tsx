import type { Area } from "@stormej/design/areas";
import type { ComponentProps, ReactNode } from "react";

/** one part of the strip, set as stormej.me sets an area (its
    AreaSection): the ink mark and a line in the margin, the body beside it
    on the 12 columns. sideways, the same section is one panel */
export function StripArea({
	area,
	children,
	className,
	label,
	note,
	side,
	...rest
}: Omit<ComponentProps<"section">, "children"> & {
	area: Area;
	children: ReactNode;
	/** the tag. left out where the heading is the area's own name: it carries
	    the stroke itself, and the body takes the margin too */
	label?: string;
	note?: ReactNode;
	/** anything else the margin holds under the note, such as faces */
	side?: ReactNode;
}) {
	return (
		<section
			className={`wrap cols area s-area a-${area} ${className ?? ""}`}
			data-untagged={label ? undefined : ""}
			{...rest}
		>
			{label ? (
				<div className="area-side">
					<div className="area-side-in">
						<span className="mark">{label}</span>
						{note ? <p className="note">{note}</p> : null}
						{side}
					</div>
				</div>
			) : null}
			<div className="area-body">{children}</div>
		</section>
	);
}
