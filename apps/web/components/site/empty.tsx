import type { Area } from "@stormej/design/areas";
import { Link } from "@/components/site/link";

/** an area with nothing in it: the ink mark, one honest line, and where
    to go instead */
export function Empty({
	area,
	href = "/",
	line,
	linkLabel = "back to the front page",
}: {
	area: Area;
	href?: string;
	line: string;
	linkLabel?: string;
}) {
	return (
		<div className={`empty a-${area}`}>
			<span aria-hidden="true" className="empty-stroke" />
			<p>{line}</p>
			<Link className="ln" href={href}>
				{linkLabel}
			</Link>
		</div>
	);
}
