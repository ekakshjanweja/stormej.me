import { AREAS } from "@stormej/design/areas";
import { SITE } from "@/lib/strip/profile";

/** the main site's page-edge tabs (apps/web/components/site/thumb-index.tsx).
    strip belongs to no area, so none is current and each opens its page
    on stormej.me */
export function StripThumbs() {
	return (
		<nav aria-label="index">
			<ul className="thumbs">
				{AREAS.map((tab) => (
					<li key={tab.id}>
						<a className={`a-${tab.id}`} href={`${SITE}${tab.href}`}>
							<span>{tab.label}</span>
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
