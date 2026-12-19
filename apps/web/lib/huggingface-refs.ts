import type {
	HuggingFaceRepoRef,
	HuggingFaceRepoType,
} from "@/lib/huggingface";

const STAT_TAG = /<HuggingFaceStat\b([^>]*)\/?>/g;
const ID_ATTR = /\bid="([^"]+)"/;
const TYPE_ATTR = /\btype="(dataset|model|space)"/;

/** the repos a page's mdx shows with <HuggingFaceStat>, read from its
    source so the route can fetch their numbers before rendering */
export function huggingFaceRefsIn(mdx: string): HuggingFaceRepoRef[] {
	return [...mdx.matchAll(STAT_TAG)].flatMap(([, attrs = ""]) => {
		const id = ID_ATTR.exec(attrs)?.[1];
		if (!id) {
			return [];
		}
		const type = (TYPE_ATTR.exec(attrs)?.[1] ??
			"dataset") as HuggingFaceRepoType;
		return [{ id, type }];
	});
}
