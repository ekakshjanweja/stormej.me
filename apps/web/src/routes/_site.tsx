import { createFileRoute, Outlet } from "@tanstack/react-router";
import { NotFoundPage } from "@/components/site/not-found-page";
import RouteError from "@/components/site/route-error";
import { SiteChrome } from "@/components/site/site-chrome";
import siteCss from "@/styles/site.css?url";

/* every page but the home wears the classic frame and stylesheet */
export const Route = createFileRoute("/_site")({
	component: SiteLayout,
	errorComponent: ({ error, reset }) => (
		<RouteError error={error} retry={reset} />
	),
	head: () => ({ links: [{ href: siteCss, rel: "stylesheet" }] }),
	notFoundComponent: SiteNotFound,
});

function SiteLayout() {
	return (
		<SiteChrome>
			<Outlet />
		</SiteChrome>
	);
}

/* a missing post or project: the not-found takes the layout's place, so
   it puts the frame back on */
function SiteNotFound() {
	return (
		<SiteChrome>
			<title>not found - ekaksh janweja</title>
			<meta content="noindex, nofollow" name="robots" />
			<NotFoundPage />
		</SiteChrome>
	);
}
