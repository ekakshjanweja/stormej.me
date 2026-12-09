import {
	fetchHuggingFaceStats,
	formatDownloadsCompact,
	type HuggingFaceRepoType,
} from "@/lib/huggingface";

interface HuggingFaceStatProps {
	/** repo id, e.g. fpvlabs/stera-10m */
	id: string;
	type?: HuggingFaceRepoType;
}

/** a live download count for a hugging face repo, the figure in the serif.
    an async server component, so the fetch never reaches the client; when
    hugging face doesn't answer it says where to look instead of a number */
export async function HuggingFaceStat({
	id,
	type = "dataset",
}: HuggingFaceStatProps) {
	const [stats] = await fetchHuggingFaceStats([{ id, type }]);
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
