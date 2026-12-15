import { createSearchAPI } from "fumadocs-core/search/server";
import { searchIndexes } from "@/lib/search";

export const { GET } = createSearchAPI("advanced", {
	indexes: searchIndexes,
	language: "english",
});
