import { Figure } from "@/components/case-study/chapter-figure";
import { Shots } from "@/components/site/shots";
import type { WorkImageAsset } from "@/lib/types/types";
import type { ChapterFigure } from "@/lib/work-figures";

/* how a chapter is set follows from what it has to show: a number, and it's
   set large beside the words; no screens, and the title stands beside the
   words; one, and the words stand beside it; more, and they take the full
   width under the words */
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
	figure,
	children,
}: {
	id: string;
	label: string;
	title: string;
	pullQuote?: string;
	index: number;
	media?: WorkImageAsset[];
	landscape?: boolean;
	/** the number the chapter turns on, shown large beside its words */
	figure?: ChapterFigure;
	children?: React.ReactNode;
}) {
	return (
		<section
			className="chapter"
			data-shape={
				figure?.kind ??
				(landscape ? "under" : shapeOf(media ? media.length : 0))
			}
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
			{figure ? <Figure figure={figure} /> : null}
			<Shots images={media} label={label} landscape={landscape} />
		</section>
	);
}
