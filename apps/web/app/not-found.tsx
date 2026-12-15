import type { Metadata } from "next";
import { NotFoundPage } from "@/components/site/not-found-page";
import { SiteChrome } from "@/components/site/site-chrome";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "not found",
};

/* an address that matches no route sits outside (home), so it puts on the
   site's frame itself */
export default function NotFound() {
	return (
		<SiteChrome>
			<NotFoundPage />
		</SiteChrome>
	);
}
