import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Banner } from "fumadocs-ui/components/banner";
import { Card, Cards } from "fumadocs-ui/components/card";
import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { File, Files, Folder } from "fumadocs-ui/components/files";
import { GithubInfo } from "fumadocs-ui/components/github-info";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import { InlineTOC } from "fumadocs-ui/components/inline-toc";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { TypeTable } from "fumadocs-ui/components/type-table";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type * as React from "react";
import { Spread } from "./case-study/spread";
import { ChapterNav } from "./mdx/chapter-nav";
import { CopyFile } from "./mdx/copy-file";
import { Figure } from "./mdx/figure";
import { FlutterDemo } from "./mdx/flutter-demo";
import { Gallery } from "./mdx/gallery";
import { Highlights } from "./mdx/highlights";
import { HuggingFaceStat } from "./mdx/hugging-face-stat";
import { Lead } from "./mdx/lead";
import { Links } from "./mdx/links";
import { Mermaid } from "./mdx/mermaid";
import { Notable } from "./mdx/notable";
import { Outcomes } from "./mdx/outcomes";
import { Screens } from "./mdx/screens";
import { StoreLinks } from "./mdx/store-links";
import { Tldr } from "./mdx/tldr";

// old posts name their callouts note / tip / warning / danger; fumadocs'
// names are info / warn / error / success. either way the callout is a well
// with a marker title, and the marker takes an ink that says how loud it is
type CalloutType =
	| "note"
	| "tip"
	| "warning"
	| "danger"
	| "info"
	| "warn"
	| "error"
	| "success";

const CALLOUT_INK: Record<CalloutType, string> = {
	danger: "a-blog",
	error: "a-blog",
	info: "a-projects",
	note: "a-projects",
	success: "a-about",
	tip: "a-about",
	warn: "a-trove",
	warning: "a-trove",
};

const CALLOUT_LABEL: Record<CalloutType, string> = {
	danger: "careful",
	error: "careful",
	info: "note",
	note: "note",
	success: "tip",
	tip: "tip",
	warn: "heads up",
	warning: "heads up",
};

function MappedCallout({
	type = "note",
	title,
	children,
}: {
	type?: CalloutType;
	title?: string;
	children: React.ReactNode;
}) {
	return (
		<aside className={`callout ${CALLOUT_INK[type] ?? ""}`}>
			<span className="mark">{title ?? CALLOUT_LABEL[type] ?? "note"}</span>
			<div className="callout-body">{children}</div>
		</aside>
	);
}

// a youtube film in an older post
function Yt({ videoId }: { videoId: string }) {
	return (
		<div className="plate embed">
			<iframe
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
				allowFullScreen
				loading="lazy"
				src={`https://www.youtube.com/embed/${videoId}`}
				title={`youtube ${videoId}`}
			/>
		</div>
	);
}

// two things side by side, in an older post
function Compare({
	leftTitle,
	rightTitle,
	left,
	right,
}: {
	leftTitle: string;
	rightTitle: string;
	left: React.ReactNode;
	right: React.ReactNode;
}) {
	return (
		<div className="compare">
			<section>
				<h4>{leftTitle}</h4>
				{left}
			</section>
			<section>
				<h4>{rightTitle}</h4>
				{right}
			</section>
		</div>
	);
}

function Badge({ children }: { children: React.ReactNode }) {
	return <span className="tag">{children}</span>;
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
	return {
		...defaultMdxComponents,
		// Fumadocs UI components — available in any MDX file.
		Accordion,
		Accordions,
		Badge,
		Banner,
		Callout: MappedCallout,
		Card,
		Cards,
		ChapterNav,
		CodeBlock,
		Compare,
		CopyFile,
		Figure,
		File,
		Files,
		FlutterDemo,
		Folder,
		Gallery,
		GithubInfo,
		Highlights,
		HuggingFaceStat,
		ImageZoom,
		InlineTOC,
		// Click-to-zoom for inline images.
		img: (props) => (
			<ImageZoom {...(props as React.ComponentProps<typeof ImageZoom>)} />
		),
		Lead,
		Links,
		Mermaid,
		Notable,
		Outcomes,
		Pre,
		pre: ({ ref: _ref, ...props }) => (
			<CodeBlock {...props}>
				<Pre>{props.children}</Pre>
			</CodeBlock>
		),
		Screens,
		Spread,
		Step,
		Steps,
		StoreLinks,
		Tab,
		Tabs,
		Tldr,
		TypeTable,
		// Custom legacy components used by existing content.
		Yt,
		...components,
	} satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
	type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
