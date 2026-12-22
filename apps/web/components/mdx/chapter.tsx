import { Shots } from "@/components/site/shots";
import type { WorkImageAsset } from "@/lib/types/types";

/* how a chapter is set follows from what it has to show: no screens, and
   the title stands beside the words; one, and the words stand beside it;
   more, and they take the full width under the words */
const shapeOf = (screens: number) => {
	if (screens === 0) {
		return "words";
	}
	return screens === 1 ? "beside" : "under";
};

/** a numbered chapter of a case study: its number and label, the title, the
    text in the measure, and its screens on plates */
export function Chapter({
	id,
	label,
	title,
	pullQuote,
	index,
	media,
	landscape,
	children,
}: {
	id: string;
	label: string;
	title: string;
	pullQuote?: string;
	index: number;
	media?: WorkImageAsset[];
	landscape?: boolean;
	children?: React.ReactNode;
}) {
	return (
		<section
			className="chapter"
			data-shape={landscape ? "under" : shapeOf(media ? media.length : 0)}
			id={id}
		>
			<div className="chapter-head">
				<p className="chapter-kicker">
					<span className="label">{String(index + 1).padStart(2, "0")}</span>
					<span className="tag">{label}</span>
				</p>
				<h2>{title}</h2>
			</div>
			{children || pullQuote ? (
				<div className="chapter-body">
					{children}
					{pullQuote ? <blockquote>{pullQuote}</blockquote> : null}
				</div>
			) : null}
			<Shots images={media} label={label} landscape={landscape} />
		</section>
	);
}
