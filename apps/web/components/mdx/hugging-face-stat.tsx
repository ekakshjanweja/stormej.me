import { createContext, use } from "react";
import {
	formatDownloadsCompact,
	type HuggingFaceRepoStats,
	type HuggingFaceRepoType,
} from "@/lib/huggingface";

/** the stats a page's <HuggingFaceStat>s show, keyed by repo id. the
    route's loader fetches them on the server (src/routes/_site/work/$slug.tsx),
    so the figure is in the first paint and the fetch never reaches the client */
export const HuggingFaceStatsContext = createContext<
	Record<string, HuggingFaceRepoStats>
>({});

interface HuggingFaceStatProps {
	/** repo id, e.g. fpvlabs/stera-10m */
	id: string;
	type?: HuggingFaceRepoType;
}

/** a live download count for a hugging face repo, the figure in the serif.
    when hugging face doesn't answer it says where to look instead of a number */
export function HuggingFaceStat({ id }: HuggingFaceStatProps) {
	const stats = use(HuggingFaceStatsContext)[id];
	if (!stats) {
		return null;
	}
	return (
		<p className="stat">
			{stats.downloads === undefined ? null : (
				<b>{formatDownloadsCompact(stats.downloads)}</b>
			)}
			<span>
				{stats.downloads === undefined ? "the " : "downloads of the "}
				{stats.type}{" "}
				<a
					className="ln"
					href={stats.url}
					rel="noopener noreferrer"
					target="_blank"
				>
					{id}
				</a>{" "}
				on hugging face
			</span>
		</p>
	);
}
