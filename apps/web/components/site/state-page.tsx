import type { Area } from "@stormej/design/areas";
import type { ReactNode } from "react";

/** a page that is a state, not content: the 404 and the error. the figure
    in the serif, one line, and where to go */
export function StatePage({
	actions,
	area = "pencil",
	code,
	label,
	lede,
	title,
}: {
	actions: ReactNode;
	area?: Area;
	code: string;
	label: string;
	lede: ReactNode;
	title: ReactNode;
}) {
	return (
		<section
			aria-labelledby="state-title"
			className={`wrap cols state a-${area}`}
		>
			<div className="area-side">
				<div className="area-side-in">
					<span className="mark">{label}</span>
				</div>
			</div>
			<div className="area-body">
				<p aria-hidden="true" className="state-code">
					{code}
				</p>
				<h1 className="page-title" id="state-title">
					{title}
				</h1>
				<p className="post-lede">{lede}</p>
				<div className="state-actions">{actions}</div>
			</div>
		</section>
	);
}
