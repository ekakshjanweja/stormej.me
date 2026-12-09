import { readFileSync } from "node:fs";
import { join } from "node:path";
import { source } from "@/lib/source";

export interface BlogListItem {
	date?: string;
	description?: string;
	formattedDate: string;
	/** "apr 28, 2026", for the narrow date column in rows */
	shortDate: string;
	slug: string;
	title: string;
	url: string;
	/** words of prose, code blocks left out */
	words: number;
}

const fmt = (d?: string) => {
	if (!d) {
		return "";
	}
	return new Date(d).toLocaleDateString("en-US", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});
};

const shortFmt = (d?: string) => {
	if (!d) {
		return "";
	}
	return new Date(d)
		.toLocaleDateString("en-US", {
			day: "numeric",
			month: "short",
			year: "numeric",
		})
		.toLowerCase();
};

const CODE_FENCE = /```[\s\S]*?```/g;
const FRONTMATTER = /^---[\s\S]*?---/;
const TAG = /<[^>]+>/g;
const WORD = /[a-z0-9]+/gi;

/** words a reader reads: frontmatter, code fences and jsx tags left out */
export function countWords(mdx: string) {
	const prose = mdx
		.replace(FRONTMATTER, "")
		.replace(CODE_FENCE, "")
		.replace(TAG, " ");
	return prose.match(WORD)?.length ?? 0;
}

function wordsIn(slug: string) {
	try {
		return countWords(
			readFileSync(join(process.cwd(), "content/blogs", `${slug}.mdx`), "utf8")
		);
	} catch {
		return 0;
	}
}

export function listBlogs(): BlogListItem[] {
	const pages = source.getPages().filter((p) => {
		const { published } = p.data as { published?: boolean };
		return published !== false;
	});

	return pages
		.map((page) => {
			const data = page.data as {
				title: string;
				description?: string;
				date?: string;
			};
			const slug = page.slugs[0] ?? "";
			return {
				date: data.date,
				description: data.description,
				formattedDate: fmt(data.date),
				shortDate: shortFmt(data.date),
				slug,
				title: data.title,
				url: page.url,
				words: wordsIn(slug),
			};
		})
		.sort((a, b) => {
			const ta = a.date ? new Date(a.date).getTime() : 0;
			const tb = b.date ? new Date(b.date).getTime() : 0;
			return tb - ta;
		});
}
