import { createFileRoute } from "@tanstack/react-router";
import { createIsomorphicFn, createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import {
	ClassicHome,
	type ClassicHomeData,
} from "@/components/home/classic-home";
import {
	loadYearGraph,
	type YearGraphData,
} from "@/components/home/year-graph";
import { SiteChrome } from "@/components/site/site-chrome";
import { listBlogs } from "@/lib/blog";
import { pageHead } from "@/lib/head";
import { homeContents } from "@/lib/home";
import { LAYOUT_COOKIE, STRIP_VALUE } from "@/lib/layout";
import { listPublications, withHuggingFaceDownloads } from "@/lib/publication";
import { SITE_TAGLINE } from "@/lib/schema";
import { listFeatures } from "@/lib/showcase";
import { listWork, listWorkForHome } from "@/lib/work";
import { Home as StripHome } from "@/strip/components/home";
import type { StripWriting } from "@/strip/components/writing";
import { StripLayout } from "@/strip/layout";
import stripCss from "@/strip/styles/index.css?url";
import siteCss from "@/styles/site.css?url";

/* the home answers to the layout a visitor chose (lib/layout.ts), and the
   address stays /. src/server.ts saves or clears the choice from
   ?layout=; this route reads it and serves classic or strip in place */

const HOME_POSTS = 4;

type Layout = "classic" | "strip";

const readLayout = createIsomorphicFn()
	.server(() => getCookie(LAYOUT_COOKIE))
	.client(
		() =>
			document.cookie
				.split("; ")
				.find((pair) => pair.startsWith(`${LAYOUT_COOKIE}=`))
				?.split("=")[1]
	);

const loadClassic = createServerFn({ method: "GET" }).handler(
	async (): Promise<ClassicHomeData> => {
		const all = listWork();
		const [[paper], year] = await Promise.all([
			withHuggingFaceDownloads(listPublications()),
			loadYearGraph(),
		]);
		return {
			contents: homeContents(),
			features: listFeatures(),
			paper: paper ?? null,
			posts: listBlogs().slice(0, HOME_POSTS),
			work: {
				count: all.length,
				firstYear: Math.min(...all.map((item) => item.startDate.getFullYear())),
				rows: listWorkForHome(),
			},
			year,
		};
	}
);

const loadWriting = createServerFn({ method: "GET" }).handler(
	async (): Promise<StripWriting> => {
		const [paper] = await withHuggingFaceDownloads(listPublications());
		return { paper: paper ?? null, posts: listBlogs().slice(0, HOME_POSTS) };
	}
);

/* the two layouts never share a document, or one's scripts would run under
   the other's page. strip links out with plain anchors; coming home from a
   classic page with strip saved loads / in full */
const inStripDocument = () =>
	document.querySelector(`link[href="${stripCss}"]`) !== null;

type HomeData =
	| { layout: "classic"; classic: ClassicHomeData }
	| {
			layout: "strip";
			github: YearGraphData | null;
			writing: StripWriting;
	  };

// biome-ignore assist/source/useSortedKeys: loader comes before head, which reads its data; tanstack infers the types in order
export const Route = createFileRoute("/")({
	component: HomeRoute,
	loader: async ({ preload }): Promise<HomeData> => {
		const layout: Layout = readLayout() === STRIP_VALUE ? "strip" : "classic";
		if (layout === "strip") {
			if (typeof document !== "undefined" && !preload && !inStripDocument()) {
				window.location.assign("/");
				await new Promise<void>(() => undefined);
			}
			const [github, writing] = await Promise.all([
				loadYearGraph(),
				loadWriting(),
			]);
			return { github, layout, writing };
		}
		return { classic: await loadClassic(), layout };
	},
	head: ({ loaderData }) => {
		if (loaderData?.layout === "strip") {
			return {
				links: [{ href: stripCss, rel: "stylesheet" }],
				meta: [
					{ title: "ekaksh janweja" },
					{
						content:
							"founding engineer building products from idea to production. the portfolio, run sideways.",
						name: "description",
					},
					{ content: "noindex, nofollow", name: "robots" },
				],
			};
		}
		const head = pageHead({
			image: "/og/home.png",
			imageAlt: `ekaksh janweja, ${SITE_TAGLINE}`,
			path: "/",
		});
		return {
			links: [{ href: siteCss, rel: "stylesheet" }, ...head.links],
			meta: head.meta,
		};
	},
});

function HomeRoute() {
	const data = Route.useLoaderData();
	if (data.layout === "strip") {
		return (
			<StripLayout>
				<StripHome github={data.github} writing={data.writing} />
			</StripLayout>
		);
	}
	return (
		<SiteChrome>
			<ClassicHome data={data.classic} />
		</SiteChrome>
	);
}
