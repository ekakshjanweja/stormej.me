import type { Area } from "@stormej/design/areas";
import type { ReactNode } from "react";
import { Link } from "@/components/site/link";
import { Plate, PlateImage } from "@/components/site/plate";
import {
	type PostEnd,
	PostEnds,
	type PostFact,
} from "@/components/site/post-layout";
import { Toc, type TocItem } from "@/components/site/toc";
import type { WorkImageAsset } from "@/lib/types/types";

const PHONE = 1170 / 2532;
const BEFORE_BRACKET = /\s+(?=\()/;

/** a role's first screens, standing on the opening mat and cut by its foot */
export function StageScreens({
	images,
	label,
}: {
	images: WorkImageAsset[];
	label: string;
}) {
	return (
		<ul aria-label={`${label}, first screens`} className="stage-screens">
			{images.map((asset, index) => (
				<li key={typeof asset === "string" ? asset : asset.light}>
					<Plate aspect={PHONE}>
						<PlateImage
							alt={`${label}, screen ${index + 1} of ${images.length}`}
							priority
							sizes="(max-width: 640px) 45vw, 280px"
							src={asset}
						/>
					</Plate>
				</li>
			))}
		</ul>
	);
}

/** a role or a project, told at length. it opens across the whole page: the
    name large, the facts in one row, then the thing itself on a mat in the
    area's ink. the story runs under it with its contents beside it, and its
    screens take the width the words don't */
export function CaseLayout({
	area,
	areaHref,
	areaLabel,
	children,
	end,
	facts,
	lede,
	meta,
	notes = [],
	stage,
	title,
	toc,
}: {
	area: Area;
	areaHref: string;
	areaLabel: string;
	children?: ReactNode;
	end: PostEnd[];
	facts: PostFact[];
	lede?: ReactNode;
	meta: ReactNode[];
	/** the points worth knowing first, set in columns under the stage */
	notes?: ReactNode[];
	/** the film or the first screens, on the opening mat */
	stage?: ReactNode;
	title: string;
	toc: TocItem[];
}) {
	/* the marker never wraps, so it takes the name alone: a former name in
	   brackets follows unmarked, free to drop to the next line */
	const [name, ...rest] = title.split(BEFORE_BRACKET);
	const aside = rest.join(" ");
	return (
		<article className={`case a-${area}`}>
			<header className="wrap cols case-head">
				<div className="case-tag draw">
					<Link className="mark" href={areaHref}>
						{areaLabel}
					</Link>
					{meta.map((line, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: a fixed, ordered list of lines
						<span className="note" key={index}>
							{line}
						</span>
					))}
				</div>
				<h1 className="case-title">
					<span className="hl">{name}</span>
					{aside ? ` ${aside}` : null}
				</h1>
				{lede ? <p className="post-lede case-lede">{lede}</p> : null}
				{facts.length > 0 ? (
					<dl className="post-facts case-facts">
						{facts.map((fact) => (
							<div key={fact.label}>
								<dt>{fact.label}</dt>
								<dd>{fact.value}</dd>
							</div>
						))}
					</dl>
				) : null}
			</header>
			{stage ? (
				<div className="wrap">
					<div className="case-stage">{stage}</div>
				</div>
			) : null}
			{notes.length > 0 ? (
				<ol aria-label="in short" className="wrap case-notes">
					{notes.map((note, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: notes are fixed and ordered
						<li key={index}>
							<span className="label">{index + 1}</span>
							<span>{note}</span>
						</li>
					))}
				</ol>
			) : null}
			<div className="wrap cols case-body">
				<aside className="post-side">
					<div className="post-side-in">
						<Toc items={toc} />
					</div>
				</aside>
				{children ? <div className="case-main prose-hl">{children}</div> : null}
				<PostEnds items={end} />
			</div>
		</article>
	);
}
