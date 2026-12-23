import type { CSSProperties } from "react";
import type { Amount, ChapterFigure } from "@/lib/work-figures";

/** a chapter's point, drawn: a number alone on a mat, two bars that show how
    far it fell, a file sent in parts, one stream beside its copy, or the
    steps a thing goes through */
export function Figure({ figure }: { figure: ChapterFigure }) {
	switch (figure.kind) {
		case "number":
			return (
				<p className="chapter-number">
					<b className="numeral-n">{figure.value}</b>
					<span className="numeral-cap">{figure.caption}</span>
				</p>
			);
		case "drop":
			return <Drop {...figure} />;
		case "parts":
			return <Parts {...figure} />;
		case "twins":
			return <Twins {...figure} />;
		case "steps":
			return (
				<ol className="chapter-steps">
					{figure.steps.map((step) => (
						<li key={step}>{step}</li>
					))}
				</ol>
			);
		default:
			return null;
	}
}

function Drop({
	after,
	before,
	caption,
}: {
	after: Amount;
	before: Amount;
	caption: string;
}) {
	const largest = Math.max(before.size, after.size);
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
						style={{ "--share": amount.size / largest } as CSSProperties}
					/>
				</div>
			))}
		</figure>
	);
}

const PARTS = 24;
/* where the drawn upload was cut off, and where it is now */
const CUT_AT = 11;
const SENT = 17;

function Parts({ caption, value }: { caption: string; value: string }) {
	return (
		<figure className="chapter-parts">
			<b className="drop-value">{value}</b>
			<span aria-hidden="true" className="parts-row">
				{Array.from({ length: PARTS }, (_, part) => (
					<span
						data-cut={part === CUT_AT ? "" : undefined}
						data-sent={part < SENT ? "" : undefined}
						// biome-ignore lint/suspicious/noArrayIndexKey: a fixed row of parts
						key={part}
					/>
				))}
			</span>
			<figcaption className="label">{caption}</figcaption>
		</figure>
	);
}

function Twins({ caption, rows }: { caption: string; rows: [string, string] }) {
	return (
		<figure className="chapter-twins">
			{rows.map((row) => (
				<div className="twin" key={row}>
					<span className="label">{row}</span>
					<span aria-hidden="true" className="twin-ticks" />
				</div>
			))}
			<figcaption className="label">{caption}</figcaption>
		</figure>
	);
}
