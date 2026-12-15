import { Shots } from "@/components/site/shots";
import type { WorkImageAsset } from "@/lib/types/types";

/** a numbered chapter of a case study: its number and label on the ink,
    the title, the text in the measure, then its screens on plates */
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
		<section className="chapter" id={id}>
			<p className="chapter-kicker">
				<span className="label">{String(index + 1).padStart(2, "0")}</span>
				<span className="tag">{label}</span>
			</p>
			<h2>{title}</h2>
			{children ? <div className="chapter-body">{children}</div> : null}
			{pullQuote ? <blockquote>{pullQuote}</blockquote> : null}
			<Shots images={media} label={label} landscape={landscape} />
		</section>
	);
}
