import { Link } from "@/components/site/link";

interface Outcome {
	href?: string;
	label: string;
	metric: string;
}

function Row({ outcome }: { outcome: Outcome }) {
	const content = (
		<>
			<span className="outcome-metric">
				{outcome.href ? (
					<span className="ln">{outcome.metric}</span>
				) : (
					outcome.metric
				)}
			</span>
			<span className="outcome-label">{outcome.label}</span>
		</>
	);
	if (outcome.href) {
		return (
			<Link className="outcome" href={outcome.href}>
				{content}
			</Link>
		);
	}
	return <div className="outcome">{content}</div>;
}

/** what a project or job came to, as a ledger: the figure in the serif on
    the left, what it means beside it. a row with a write-up links to it */
export function Outcomes({
	items,
	sectionId = "outcomes",
	label = "outcomes",
}: {
	items?: Outcome[];
	sectionId?: string;
	label?: string;
}) {
	if (!items || items.length === 0) {
		return null;
	}
	return (
		<section className="outcomes" id={sectionId}>
			<h2 className="outcomes-h">{label}</h2>
			<ul>
				{items.map((outcome) => (
					<li key={outcome.metric}>
						<Row outcome={outcome} />
					</li>
				))}
			</ul>
		</section>
	);
}
