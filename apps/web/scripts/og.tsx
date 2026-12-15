/* writes every share card to public/og as a png, before vite builds.
   it runs in bun outside vite, so it reads the mdx frontmatter itself
   rather than through the content collections. the slugs are the ones the
   old runtime routes prerendered: every file in blogs, projects and work,
   and the trove entries lib/trove-config.ts leaves on */

import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { load } from "js-yaml";
import { isTroveSlugEnabled } from "../lib/trove-config";
import {
	cardText,
	loadOgAssets,
	type OgKind,
	type RenderOgOptions,
	renderOg,
} from "./og/render";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "public/og");
const FRONTMATTER = /^---\n([\s\S]*?)\n---/;

type Frontmatter = Record<string, unknown>;

interface Card extends RenderOgOptions {
	/** where under public/og, without .png */
	path: string;
}

async function entries(dir: string) {
	const folder = join(ROOT, "content", dir);
	const files = (await readdir(folder)).filter((file) => file.endsWith(".mdx"));
	return await Promise.all(
		files.map(async (file) => {
			const raw = await readFile(join(folder, file), "utf8");
			const yaml = FRONTMATTER.exec(raw)?.[1] ?? "";
			return {
				data: (load(yaml) ?? {}) as Frontmatter,
				slug: file.slice(0, -".mdx".length),
			};
		})
	);
}

const text = (value: unknown) =>
	typeof value === "string" && value ? value : undefined;

const asDate = (value: unknown) =>
	value instanceof Date ? value : new Date(String(value));

function longDate(value: unknown) {
	if (!value) {
		return;
	}
	return asDate(value).toLocaleDateString("en-US", {
		day: "numeric",
		month: "long",
		timeZone: "UTC",
		year: "numeric",
	});
}

function monthYear(value: Date) {
	return value
		.toLocaleString("en-US", {
			month: "short",
			timeZone: "UTC",
			year: "numeric",
		})
		.toLowerCase();
}

function workMeta(data: Frontmatter) {
	const start = asDate(data.startDate);
	const end = data.endDate ? asDate(data.endDate) : undefined;
	const range = `${monthYear(start)} to ${end ? monthYear(end) : "present"}`;
	const role = text(data.role);
	return role ? `${role} · ${range}` : range;
}

async function cards(): Promise<Card[]> {
	const sections: OgKind[] = [
		"home",
		"blog",
		"projects",
		"gear",
		"work",
		"trove",
	];
	const list: Card[] = sections.map((kind) => ({ kind, path: kind }));

	for (const { data, slug } of await entries("blogs")) {
		list.push({
			kind: "blog",
			meta: longDate(data.date),
			path: `blog/${slug}`,
			title: text(data.title),
		});
	}
	for (const { data, slug } of await entries("projects")) {
		list.push({
			kind: "projects",
			meta: text(data.subtitle),
			path: `projects/${slug}`,
			title: text(data.title),
		});
	}
	for (const { data, slug } of await entries("work")) {
		list.push({
			kind: "work",
			meta: workMeta(data),
			path: `work/${slug}`,
			title: text(data.title),
		});
	}
	for (const { data, slug } of await entries("trove")) {
		if (!isTroveSlugEnabled(slug)) {
			continue;
		}
		const tech = Array.isArray(data.tech) ? (data.tech as string[]) : [];
		const meta = [text(data.sourceFile), ...tech].filter(Boolean).join(" · ");
		list.push({
			kind: "trove",
			meta: meta || undefined,
			path: `trove/${slug}`,
			title: text(data.title),
		});
	}
	return list;
}

const all = await cards();
const texts = all.map(cardText);
const assets = await loadOgAssets(
	`stormej${texts.map((t) => `${t.label}${t.line ?? ""}`).join("")}0123456789`,
	texts.map((t) => t.headline).join("")
);

await rm(OUT, { force: true, recursive: true });
await Promise.all(
	all.map(async (card) => {
		const file = join(OUT, `${card.path}.png`);
		await mkdir(dirname(file), { recursive: true });
		await writeFile(file, await renderOg(card, assets));
	})
);
console.log(`og: ${all.length} cards in public/og`);
