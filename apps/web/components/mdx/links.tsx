interface LinkItem {
	href: string;
	label: string;
}

/** outside links for a case study, each on the area's stroke */
export function Links({
	title,
	items,
}: {
	title?: string;
	items?: LinkItem[];
}) {
	if (!items || items.length === 0) {
		return null;
	}
	return (
		<section className="links">
			{title ? <h3>{title}</h3> : null}
			<ul>
				{items.map((item) => (
					<li key={item.href}>
						<a
							className="ln"
							href={item.href}
							rel="noopener noreferrer"
							target="_blank"
						>
							{item.label}
						</a>
					</li>
				))}
			</ul>
		</section>
	);
}
