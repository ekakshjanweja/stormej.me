import { Links } from "./links";

interface NotableLink {
	href: string;
	label: string;
}

/** the thing worth knowing before the case study, on its own well */
export function Notable({
	id = "notable",
	label = "notable",
	title,
	children,
	links,
}: {
	id?: string;
	label?: string;
	title?: string;
	children?: React.ReactNode;
	links?: NotableLink[];
}) {
	return (
		<section className="callout notable a-publication" id={id}>
			<span className="mark">{label}</span>
			{title ? <h3 className="notable-title">{title}</h3> : null}
			{children ? <div className="callout-body">{children}</div> : null}
			{links && links.length > 0 ? <Links items={links} /> : null}
		</section>
	);
}
