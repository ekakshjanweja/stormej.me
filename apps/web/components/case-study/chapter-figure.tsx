import type { CSSProperties } from "react";
import type { ChapterFigure } from "@/lib/work-figures";

/** a chapter's number at display size: alone on a mat, or as two bars that
    show how far it fell */
export function Figure({ figure }: { figure: ChapterFigure }) {
	if (figure.kind === "number") {
		return (
			<p className="chapter-number">
				<b className="numeral-n">{figure.value}</b>
				<span className="numeral-cap">{figure.caption}</span>
			</p>
		);
	}
	const { after, before, caption } = figure;
	return (
		<figure className="chapter-drop">
			<figcaption className="label">{caption}</figcaption>
			{[before, after].map((amount) => (
				<div className="drop-row" key={amount.label}>
					<b className="drop-value">{amount.value}</b>
					<span className="label">{amount.label}</span>
					<span
						aria-hidden="true"
						className="drop-bar"
						style={{ "--share": amount.size / before.size } as CSSProperties}
					/>
				</div>
			))}
		</figure>
	);
}
