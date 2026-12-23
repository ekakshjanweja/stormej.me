import type { Area } from "@stormej/design/areas";
import type { ReactNode } from "react";
import { Link } from "@/components/site/link";
import { Toc, type TocItem } from "./toc";

export interface PostFact {
	label: string;
	value: ReactNode;
}

export interface PostEnd {
	href: string;
	kicker: string;
	title: string;
}

/** where to go next, at the foot of a long page */
export function PostEnds({ items }: { items: PostEnd[] }) {
	if (items.length === 0) {
		return null;
	}
	return (
		<nav aria-label="where next" className="post-end">
			{items.map((item) => (
				<Link href={item.href} key={item.href}>
					<span className="k">{item.kicker}</span>
					<span className="t">
						<span className="ln">{item.title}</span>
					</span>
				</Link>
			))}
		</nav>
	);
}

/** every long page on the site, set like a book's inner page: the area's
    mark, the facts and the contents in the margin, the title, lede and
    prose in the measure, sources or notes in the outer margin, and where to
    go next at the end */
export function PostLayout({
	area,
	areaHref,
	areaLabel,
	children,
	end = [],
	facts = [],
	head,
	lede,
	meta = [],
	notes,
	notesTitle = "notes",
	title,
	titleIsName = false,
	toc = [],
}: {
	area: Area;
	areaHref: string;
	areaLabel: string;
	children?: ReactNode;
	end?: PostEnd[];
	/** label / value pairs under the meta: role, stack, links */
	facts?: PostFact[];
	/** media or anything that opens the page, between the lede and the prose */
	head?: ReactNode;
	lede?: ReactNode;
	/** short lines under the mark: the date, the reading time */
	meta?: ReactNode[];
	notes?: ReactNode[];
	notesTitle?: string;
	title: ReactNode;
	/** the title is a short name (a project, a company), so it takes the
	    marker; a sentence of a title never does */
	titleIsName?: boolean;
	toc?: TocItem[];
}) {
	return (
		<div className={`wrap cols post a-${area}`}>
			<aside className="post-side">
				<div className="post-side-in">
					<div className="post-meta draw">
						<Link className="mark" href={areaHref}>
							{areaLabel}
						</Link>
						{meta.map((line, index) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: a fixed, ordered list of lines
							<span key={index}>{line}</span>
						))}
					</div>
					{facts.length > 0 ? (
						<dl className="post-facts">
							{facts.map((fact) => (
								<div key={fact.label}>
									<dt>{fact.label}</dt>
									<dd>{fact.value}</dd>
								</div>
							))}
						</dl>
					) : null}
					<Toc items={toc} />
				</div>
			</aside>

			<article className="post-main">
				<h1 className="post-title">
					{titleIsName ? <span className="hl">{title}</span> : title}
				</h1>
				{lede ? <p className="post-lede">{lede}</p> : null}
				{head ? <div className="post-head">{head}</div> : null}
				{children ? <div className="prose-hl">{children}</div> : null}
			</article>

			{notes && notes.length > 0 ? (
				<aside aria-labelledby="post-notes-h" className="post-notes">
					<div className="post-notes-in">
						<h2 className="toc-h" id="post-notes-h">
							{notesTitle}
						</h2>
						<ol>
							{notes.map((note, index) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: notes are fixed and ordered
								<li key={index}>
									<span className="n">{index + 1}</span>
									<span>{note}</span>
								</li>
							))}
						</ol>
					</div>
				</aside>
			) : null}

			<PostEnds items={end} />
		</div>
	);
}
