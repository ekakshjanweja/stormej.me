import type { Metadata } from "next";
import Link from "next/link";
import { SiteChrome } from "@/components/site/site-chrome";
import { StatePage } from "@/components/site/state-page";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "not found",
};

/* the root 404 sits outside (home), so it puts on the site's frame itself */
export default function NotFound() {
	return (
		<SiteChrome>
			<StatePage
				actions={
					<>
						<Link className="btn btn-solid" href="/">
							the front page
						</Link>
						<Link className="ln" href="/blog">
							the blog
						</Link>
						<Link className="ln" href="/projects">
							projects
						</Link>
					</>
				}
				code="404"
				label="not found"
				lede="that page isn't here. it may have moved, or the link had a typo. the index in the footer lists every part of the site."
				title="no page by that name"
			/>
		</SiteChrome>
	);
}
