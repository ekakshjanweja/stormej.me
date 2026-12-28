"use client";

import { AREAS } from "@stormej/design/areas";
import {
	type ChangeEvent,
	type KeyboardEvent as ReactKeyboardEvent,
	type MouseEvent as ReactMouseEvent,
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { Link } from "@/components/site/link";
import { track } from "@/lib/analytics";
import { askClaude, resume } from "@/lib/constants/links";
import { feedback } from "@/lib/feedback";
import type { SearchGroup } from "@/lib/search";
import { EDITABLE, SHORTCUT_PATHS } from "@/lib/shortcuts";
import { playSound } from "@/lib/sound";
import { TROVE_ENABLED } from "@/lib/trove-config";

/** what /api/search answers with (fumadocs' SortedResult) */
interface Result {
	breadcrumbs?: string[];
	content: string;
	id: string;
	type: "page" | "heading" | "text";
	url: string;
}

interface Row {
	/** the heading or paragraph that matched, under the title */
	context?: string;
	contextKind?: "heading" | "text";
	group: SearchGroup;
	/** the key that goes there, on the jump list */
	hint?: string;
	id: string;
	kind: "page" | "jump";
	text: string;
	url: string;
}

interface Group {
	group: SearchGroup;
	rows: Row[];
}

/** any page can open the search, with words already in it */
const SEARCH_EVENT = "stormej:search";

export function openSearch(query = ""): void {
	window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: query }));
}

const DEBOUNCE_MS = 110;
const MAX_PAGES = 12;
/** the context is one line: a match further in starts the line near it */
const EXCERPT_AT = 64;
const EXCERPT_LEAD = 24;

const AREA_IDS = new Set<string>(AREAS.map((area) => area.id));
const GROUP_LABELS: Partial<Record<SearchGroup, string>> = {
	publication: "papers",
};

const keyFor = (href: string) =>
	Object.entries(SHORTCUT_PATHS).find(([, path]) => path === href)?.[0];

/** with nothing typed: every place there's a key for, and the key */
const JUMPS: Group[] = [
	{
		group: "pages",
		rows: [
			{ hint: "h", text: "home", url: "/" },
			...AREAS.filter((area) => TROVE_ENABLED || area.id !== "trove").map(
				(area) => ({
					group: area.id as SearchGroup,
					hint: keyFor(area.href),
					text: area.id === "publication" ? "publications" : area.label,
					url: area.href,
				})
			),
			{ hint: "g", text: "gear", url: "/gear" },
			{ hint: "r", text: "resume", url: resume },
		].map((row) => ({
			group: "pages" as SearchGroup,
			...row,
			id: `jump:${row.url}`,
			kind: "jump" as const,
		})),
	},
];

const ink = (group: SearchGroup) =>
	AREA_IDS.has(group) ? `a-${group}` : "a-pencil";

const EXTERNAL = /^(https?:|mailto:)/;
const WWW = /^www\./;
const MD_IMAGE = /!\[[^\]]*\]\([^)]*\)/g;
const MD_LINK = /\[([^\]]*)\]\([^)]*\)/g;
const JSX_TITLE = /<[^>]*\btitle="([^"]*)"[^>]*>/g;
const ENGINE_MARK = /<\/?mark>/g;
const TAG = /<[^>]*>/g;
const EMPHASIS = /\*\*|__|~~|`|\*/g;
const PIPES = /\s*\|\s*/g;
const RULES = /[-:]{3,}/g;
const BLOCK_MARK = /^\s*(#+|>|[-+]|\d+\.)\s+/gm;
const SPACES = /\s+/g;
const SPECIAL = /[.*+?^${}()|[\]\\]/g;
const LEADING_WORD = /^\S*\s/;

/** the engine wraps each match in a mark tag. the list marks matches itself,
    so an answer is unwrapped as it arrives and is plain words from there on */
const unwrapped = (result: Result): Result => ({
	...result,
	content: result.content.replace(ENGINE_MARK, ""),
});

const isExternal = (url: string) => EXTERNAL.test(url);

/** where an outside result goes, said short: the other site's name */
function where(url: string): string {
	if (url.startsWith("mailto:")) {
		return "email";
	}
	try {
		return new URL(url).hostname.replace(WWW, "");
	} catch {
		return url;
	}
}

/** the index holds markdown sliced from the mdx; a result reads as text */
function plain(markdown: string): string {
	return markdown
		.replace(MD_IMAGE, "")
		.replace(MD_LINK, "$1")
		.replace(JSX_TITLE, " $1 ")
		.replace(TAG, " ")
		.replace(EMPHASIS, "")
		.replace(BLOCK_MARK, "")
		.replace(PIPES, " ")
		.replace(RULES, " ")
		.replace(SPACES, " ")
		.trim();
}

const escapeTerm = (term: string) => term.replace(SPECIAL, "\\$&");

/** the typed words, as one pattern to mark them by */
function patternFor(query: string): RegExp | undefined {
	const terms = query.trim().split(SPACES).filter(Boolean).map(escapeTerm);
	return terms.length > 0
		? new RegExp(`(${terms.join("|")})`, "gi")
		: undefined;
}

/** a long paragraph starts a little before its first match */
function excerpt(text: string, pattern?: RegExp): string {
	if (!pattern || text.length <= EXCERPT_AT) {
		return text;
	}
	const at = text.search(pattern);
	if (at < EXCERPT_LEAD + 8) {
		return text;
	}
	return `…${text.slice(at - EXCERPT_LEAD).replace(LEADING_WORD, "")}`;
}

/** the engine ranks by the words in the body; a page with them in its
    title is what was meant, so it moves up, keeping its matches under it */
function titlesFirst(results: Result[], query: string): Result[] {
	const terms = query.toLowerCase().split(SPACES).filter(Boolean);
	const blocks: { hits: number; results: Result[] }[] = [];
	for (const result of results) {
		if (result.type === "page" || blocks.length === 0) {
			const title = result.content.toLowerCase();
			const hits = terms.filter((term) => title.includes(term)).length;
			blocks.push({ hits: result.type === "page" ? hits : 0, results: [] });
		}
		blocks.at(-1)?.results.push(result);
	}
	return blocks
		.toSorted((a, b) => b.hits - a.hits)
		.flatMap((block) => block.results);
}

/** the line that best says why a page matched: a heading if one did, else
    the longest paragraph, which says more than a list of tags would */
function bestContext(hits: Result[], title: string) {
	let best: { kind: "heading" | "text"; text: string; url: string } | undefined;
	for (const hit of hits) {
		const text = plain(hit.content);
		if (!text || text.toLowerCase() === title.toLowerCase()) {
			continue;
		}
		const kind = hit.type === "heading" ? "heading" : "text";
		const better =
			!best ||
			(kind === "heading" && best.kind !== "heading") ||
			(kind === best.kind && text.length > best.text.length);
		if (better) {
			best = { kind, text, url: hit.url };
		}
	}
	return best;
}

/** one row per page, in the order the search ranked them, with the line
    that matched under its title, grouped under their area. a page whose
    title has every word opens at its top; otherwise at the match */
function toGroups(results: Result[], query: string): Group[] {
	const terms = query.toLowerCase().split(SPACES).filter(Boolean);
	const pages: { hits: Result[]; page: Result }[] = [];
	for (const result of results) {
		if (result.type === "page") {
			pages.push({ hits: [], page: result });
		} else {
			pages.at(-1)?.hits.push(result);
		}
	}
	const groups = new Map<SearchGroup, Row[]>();
	for (const { hits, page } of pages.slice(0, MAX_PAGES)) {
		const group = (page.breadcrumbs?.[0] ?? "pages") as SearchGroup;
		const context = bestContext(hits, page.content);
		const title = page.content.toLowerCase();
		const named = terms.every((term) => title.includes(term));
		const rows = groups.get(group) ?? [];
		rows.push({
			context: context?.text,
			contextKind: context?.kind,
			group,
			hint: isExternal(page.url) ? where(page.url) : undefined,
			id: page.id,
			kind: "page",
			text: page.content,
			url: named || !context ? page.url : context.url,
		});
		groups.set(group, rows);
	}
	return [...groups].map(([group, rows]) => ({ group, rows }));
}

function Marked({ pattern, text }: { pattern?: RegExp; text: string }) {
	if (!pattern) {
		return text;
	}
	return text.split(pattern).map((part, index) =>
		index % 2 === 1 ? (
			// biome-ignore lint/suspicious/noArrayIndexKey: the parts of one string, never reordered
			<mark key={index}>{part}</mark>
		) : (
			part
		)
	);
}

function RowLink({
	onPick,
	pattern,
	row,
}: {
	onPick: (event: ReactMouseEvent<HTMLAnchorElement>) => void;
	pattern?: RegExp;
	row: Row;
}) {
	const external = isExternal(row.url);
	const body = (
		<>
			<span className="finder-main">
				<span className="finder-title">
					<Marked pattern={pattern} text={row.text} />
				</span>
				{row.context ? (
					<span className="finder-context" data-kind={row.contextKind}>
						<Marked pattern={pattern} text={excerpt(row.context, pattern)} />
					</span>
				) : null}
			</span>
			{row.hint ? (
				<span className="finder-hint">
					{row.kind === "jump" ? <kbd>{row.hint}</kbd> : row.hint}
					{external && row.kind === "page" ? " ↗" : null}
				</span>
			) : null}
		</>
	);
	if (external) {
		const mail = row.url.startsWith("mailto:");
		return (
			<a
				data-url={row.url}
				href={row.url}
				onClick={onPick}
				rel={mail ? undefined : "noopener noreferrer"}
				tabIndex={-1}
				target={mail ? undefined : "_blank"}
			>
				{body}
			</a>
		);
	}
	return (
		<Link data-url={row.url} href={row.url} onClick={onPick} tabIndex={-1}>
			{body}
		</Link>
	);
}

/** the site's search: a button in the header, `s` or ⌘k anywhere. one
    field over every page, post, project, paper, film, component and link,
    answered by /api/search, grouped under each area's ink */
export function Finder() {
	const baseId = useId();
	const listId = `${baseId}-list`;
	const dialogRef = useRef<HTMLDialogElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const cache = useRef(new Map<string, Result[]>());
	const [query, setQuery] = useState("");
	const [found, setFound] = useState<{ query: string; results: Result[] }>();
	const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
	const [active, setActive] = useState(0);

	const typed = query.trim();
	const showing = typed && found ? found : undefined;
	const pattern = useMemo(
		() => (showing ? patternFor(showing.query) : undefined),
		[showing]
	);
	const groups = useMemo(
		() =>
			showing
				? toGroups(titlesFirst(showing.results, showing.query), showing.query)
				: JUMPS,
		[showing]
	);
	const rows = useMemo(() => groups.flatMap((group) => group.rows), [groups]);
	const pageCount = rows.filter((row) => row.kind === "page").length;

	const open = useCallback((source: "button" | "keyboard" | "page") => {
		const dialog = dialogRef.current;
		if (!dialog || dialog.open) {
			return;
		}
		dialog.showModal();
		inputRef.current?.focus();
		inputRef.current?.select();
		playSound("open");
		track("search_opened", { source });
	}, []);

	const close = useCallback(() => {
		if (dialogRef.current?.open) {
			playSound("close");
			dialogRef.current.close();
		}
	}, []);
	// esc closes the dialog without going through close()
	const onCancel = useCallback(() => playSound("close"), []);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			const mod = event.metaKey || event.ctrlKey;
			if (mod && !event.altKey && event.key.toLowerCase() === "k") {
				event.preventDefault();
				if (dialogRef.current?.open) {
					close();
				} else {
					open("keyboard");
				}
				return;
			}
			// `/` is the live cursors' chat, so search is `s`, like the other keys
			if (event.key !== "s" || mod || event.altKey || event.shiftKey) {
				return;
			}
			const { target } = event;
			if (target instanceof Element && target.closest(EDITABLE)) {
				return;
			}
			event.preventDefault();
			open("keyboard");
		};
		const onAsk = (event: Event) => {
			if (event instanceof CustomEvent && typeof event.detail === "string") {
				setQuery(event.detail);
			}
			open("page");
		};
		window.addEventListener("keydown", onKey);
		window.addEventListener(SEARCH_EVENT, onAsk);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener(SEARCH_EVENT, onAsk);
		};
	}, [close, open]);

	useEffect(() => {
		if (!typed) {
			setStatus("idle");
			return;
		}
		const cached = cache.current.get(typed);
		if (cached) {
			setFound({ query: typed, results: cached });
			setStatus("idle");
			return;
		}
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			setStatus("loading");
			try {
				const response = await fetch(
					`/api/search?query=${encodeURIComponent(typed)}`,
					{ signal: controller.signal }
				);
				if (!response.ok) {
					throw new Error(`search answered ${response.status}`);
				}
				const answer = (await response.json()) as Result[];
				const results = answer.map(unwrapped);
				cache.current.set(typed, results);
				setFound({ query: typed, results });
				setStatus("idle");
			} catch {
				if (!controller.signal.aborted) {
					setStatus("error");
				}
			}
		}, DEBOUNCE_MS);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [typed]);

	// a new answer, or none, starts again at the top
	// biome-ignore lint/correctness/useExhaustiveDependencies: rows is the trigger, not a value read here
	useEffect(() => {
		setActive(0);
		listRef.current?.scrollTo({ top: 0 });
	}, [rows]);

	useEffect(() => {
		listRef.current
			?.querySelector(`[data-index="${active}"]`)
			?.scrollIntoView({ block: "nearest" });
	}, [active]);

	const onPick = useCallback(
		(event: ReactMouseEvent<HTMLAnchorElement>) => {
			track("search_result_clicked", {
				query_length: typed.length,
				url: event.currentTarget.dataset.url,
			});
			feedback("jump");
			dialogRef.current?.close();
		},
		[typed.length]
	);

	const onOpen = useCallback(() => open("button"), [open]);

	const onType = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		playSound("key");
		setQuery(event.target.value);
	}, []);

	// the row under the pointer is the active one, as the arrows would make it
	const onPoint = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
		const row =
			event.target instanceof Element
				? event.target.closest<HTMLElement>("[data-index]")
				: null;
		if (row) {
			setActive(Number(row.dataset.index));
		}
	}, []);

	const onInputKey = useCallback(
		(event: ReactKeyboardEvent<HTMLInputElement>) => {
			const count = rows.length;
			if (count === 0) {
				return;
			}
			if (event.key === "ArrowDown" || event.key === "ArrowUp") {
				event.preventDefault();
				const step = event.key === "ArrowDown" ? 1 : -1;
				playSound("pick");
				setActive((current) => (current + step + count) % count);
				return;
			}
			if (event.key === "Enter") {
				event.preventDefault();
				listRef.current
					?.querySelector<HTMLAnchorElement>(`[data-index="${active}"] a`)
					?.click();
			}
		},
		[active, rows.length]
	);

	// a click on the dim around the sheet closes it; the sheet itself fills
	// the dialog, so only the backdrop is the dialog
	const onBackdrop = useCallback(
		(event: ReactMouseEvent<HTMLDialogElement>) => {
			if (event.target === event.currentTarget) {
				close();
			}
		},
		[close]
	);

	let index = -1;
	const optionId = (at: number) => `${baseId}-opt-${at}`;
	const noMatch = Boolean(showing) && rows.length === 0 && status !== "loading";

	return (
		<>
			<button
				aria-keyshortcuts="S Control+K Meta+K"
				aria-label="search the site"
				className="search-btn"
				onClick={onOpen}
				type="button"
			>
				<svg
					aria-hidden="true"
					fill="none"
					stroke="currentColor"
					strokeLinecap="round"
					strokeWidth="1.8"
					viewBox="0 0 24 24"
				>
					<circle cx="10.5" cy="10.5" r="6.5" />
					<path d="m15.5 15.5 5 5" />
				</svg>
				<span className="search-btn-label">search</span>
				<kbd>s</kbd>
			</button>
			{/* biome-ignore lint/a11y/noNoninteractiveElementInteractions lint/a11y/useKeyWithClickEvents: esc closes the dialog natively; the click is only the backdrop */}
			<dialog
				aria-label="search the site"
				className="finder"
				data-loading={status === "loading" ? "" : undefined}
				onCancel={onCancel}
				onClick={onBackdrop}
				ref={dialogRef}
			>
				<div className="finder-in">
					<div className="finder-field">
						<svg
							aria-hidden="true"
							fill="none"
							stroke="currentColor"
							strokeLinecap="round"
							strokeWidth="1.8"
							viewBox="0 0 24 24"
						>
							<circle cx="10.5" cy="10.5" r="6.5" />
							<path d="m15.5 15.5 5 5" />
						</svg>
						<input
							aria-activedescendant={
								rows.length > 0 ? optionId(active) : undefined
							}
							aria-autocomplete="list"
							aria-controls={listId}
							aria-expanded={rows.length > 0}
							aria-label="search"
							autoCapitalize="off"
							autoComplete="off"
							className="finder-input"
							enterKeyHint="go"
							inputMode="search"
							onChange={onType}
							onKeyDown={onInputKey}
							placeholder="search work, projects, posts…"
							ref={inputRef}
							role="combobox"
							spellCheck={false}
							type="text"
							value={query}
						/>
						<button className="finder-close" onClick={close} type="button">
							<kbd>esc</kbd>
							<span className="sr-only">close search</span>
						</button>
					</div>
					<div className="finder-body" ref={listRef}>
						<div
							aria-label="results"
							id={listId}
							onPointerMove={onPoint}
							role="listbox"
						>
							{groups.map(({ group, rows: groupRows }) => (
								// biome-ignore lint/a11y/useSemanticElements: a group of options in a listbox, which a fieldset isn't
								<div
									aria-label={showing ? group : "jump to"}
									className={
										showing
											? `finder-group ${ink(group)}`
											: `finder-group finder-jumps ${ink(group)}`
									}
									key={group}
									role="group"
								>
									<div aria-hidden="true" className="finder-group-label">
										<span className="finder-chip">
											{showing ? (GROUP_LABELS[group] ?? group) : "jump to"}
										</span>
									</div>
									{groupRows.map((row) => {
										index += 1;
										const at = index;
										return (
											<div
												aria-selected={at === active}
												className={`finder-row ${ink(row.group)}`}
												data-index={at}
												data-kind={row.kind}
												id={optionId(at)}
												key={row.id}
												role="option"
												tabIndex={-1}
											>
												<RowLink onPick={onPick} pattern={pattern} row={row} />
											</div>
										);
									})}
								</div>
							))}
						</div>
						{noMatch ? (
							<p className="finder-note">
								nothing here matches “{showing?.query}”. try a shorter word, or{" "}
								<a
									className="ln a-about"
									href={askClaude}
									rel="noopener noreferrer"
									target="_blank"
								>
									ask claude about me
								</a>
								.
							</p>
						) : null}
						{status === "error" ? (
							<p className="finder-note" role="alert">
								search didn't answer. every part of the site is in the header.
							</p>
						) : null}
					</div>
					<div className="finder-foot">
						<span className="finder-keys">
							<kbd>↑</kbd>
							<kbd>↓</kbd> to move <kbd>↵</kbd> to open
						</span>
						<span aria-live="polite">
							{showing && status !== "loading"
								? `${pageCount} ${pageCount === 1 ? "page" : "pages"}`
								: null}
						</span>
					</div>
				</div>
			</dialog>
		</>
	);
}
