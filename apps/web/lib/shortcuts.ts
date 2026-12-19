import { TROVE_ENABLED } from "@/lib/trove-config";

/** the single keys that go somewhere: the header runs them, the search
    lists them beside the places they go */
export const SHORTCUT_PATHS: Record<string, string> = {
	a: "/about",
	b: "/blog",
	g: "/gear",
	h: "/",
	p: "/projects",
	r: "/resume",
	w: "/work",
	...(TROVE_ENABLED ? { v: "/trove" } : {}),
};

/** a key typed into one of these is text, not a shortcut */
export const EDITABLE =
	"input, textarea, select, [contenteditable=''], [contenteditable='true']";
