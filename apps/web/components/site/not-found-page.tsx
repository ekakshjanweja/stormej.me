import { Link } from "@/components/site/link";
import { SearchThis } from "./search-this";
import { StatePage } from "./state-page";

/** the 404's body. the root one puts the site's frame on itself; inside
    (home) the layout already has, so it renders this alone */
export function NotFoundPage() {
	return (
		<StatePage
			actions={
				<>
					<SearchThis />
					<Link className="ln" href="/">
						the front page
					</Link>
				</>
			}
			code="404"
			label="not found"
			lede="that page isn't here. it may have moved, or the link had a typo. search finds every page, post and project by what's in it."
			title="no page by that name"
		/>
	);
}
