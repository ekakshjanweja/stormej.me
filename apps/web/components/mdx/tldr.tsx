/** the outcomes in a few lines, on a marker label */
export function Tldr({
	id = "tldr",
	label = "tldr",
	children,
}: {
	id?: string;
	label?: string;
	children: React.ReactNode;
}) {
	return (
		<section className="callout tldr" id={id}>
			<span className="mark">{label}</span>
			<div className="callout-body">{children}</div>
		</section>
	);
}
