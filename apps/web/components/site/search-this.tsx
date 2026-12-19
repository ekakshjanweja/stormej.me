"use client";

import { useLocation } from "@tanstack/react-router";
import { useCallback } from "react";
import { openSearch } from "./finder";

const SEPARATORS = /[-_.+]+/g;
const EXTENSION = /\.(html?|php|aspx?)$/i;

/** the words a dead link was probably after: its last part, spelled out.
    /blog/flutter-dark-mode-guide asks for "flutter dark mode guide" */
function wordsIn(pathname: string | null): string {
	const last = pathname?.split("/").filter(Boolean).at(-1) ?? "";
	try {
		return decodeURIComponent(last)
			.replace(EXTENSION, "")
			.replace(SEPARATORS, " ")
			.trim()
			.toLowerCase();
	} catch {
		return "";
	}
}

/** on a 404: search the site for what the address was after */
export function SearchThis() {
	const words = wordsIn(
		useLocation({ select: (location) => location.pathname })
	);
	const onClick = useCallback(() => openSearch(words), [words]);
	return (
		<button className="btn btn-solid" onClick={onClick} type="button">
			{words ? `search for “${words}”` : "search the site"}
		</button>
	);
}
