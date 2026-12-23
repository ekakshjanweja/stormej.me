import { projectsSource } from "@/lib/source";
import { PLAYABLE_REELS } from "@/lib/strip/profile";
import { listVideos } from "@/lib/videos";

/** a project's film: its own page has it too */
export interface Film {
	cover: string;
	href: string;
	seconds: number;
	slug: string;
	title: string;
	video: string;
}

/* the live projects with a film of their own on this site, and how long it
   runs. burrow's is on its own site, and here there's only a silent loop */
const FILMS = [
	{ seconds: 38, slug: "umber" },
	{ seconds: 50, slug: "aarthiqai" },
];

/** the films, with their files and names from the projects' content */
export function listFilms(): Film[] {
	return FILMS.flatMap(({ seconds, slug }) => {
		const page = projectsSource.getPage([slug]);
		if (!(page?.data.video && page.data.videoPoster)) {
			return [];
		}
		return [
			{
				cover: page.data.videoPoster,
				href: page.url,
				seconds,
				slug,
				title: page.data.title,
				video: page.data.video,
			},
		];
	});
}

/** everything /watch shows: reels, films and sessions */
export const watchCount = () =>
	PLAYABLE_REELS.length + listFilms().length + listVideos().length;
