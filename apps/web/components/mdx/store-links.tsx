interface StoreLink {
	href: string;
	label?: string;
}

const asList = (value?: StoreLink | StoreLink[]): StoreLink[] => {
	if (!value) {
		return [];
	}
	return Array.isArray(value) ? value : [value];
};

/** where an app can be installed, as plain inked links */
export function StoreLinks({
	appStore,
	playStore,
}: {
	appStore?: StoreLink | StoreLink[];
	playStore?: StoreLink | StoreLink[];
}) {
	const links = [
		...asList(appStore).map((link) => ({
			href: link.href,
			label: link.label ? `${link.label} on the app store` : "app store",
		})),
		...asList(playStore).map((link) => ({
			href: link.href,
			label: link.label ? `${link.label} on google play` : "google play",
		})),
	];
	if (links.length === 0) {
		return null;
	}
	return (
		<section className="links">
			<ul>
				{links.map((link) => (
					<li key={link.href}>
						<a
							className="ln"
							href={link.href}
							rel="noopener noreferrer"
							target="_blank"
						>
							{link.label}
						</a>
					</li>
				))}
			</ul>
		</section>
	);
}
