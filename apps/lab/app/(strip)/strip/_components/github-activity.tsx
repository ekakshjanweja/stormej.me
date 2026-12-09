"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/base";
import type { ActivityYear } from "@/lib/github-activity";
import { LINKS } from "@/lib/profile";
import { ExternalLink } from "./external-link";

const number = new Intl.NumberFormat("en-US");

type Latest = Pick<ActivityYear, "total" | "year">;

/** the year's contributions as one figure line, the way stormej.me's about
    area heads its year graph. it asks for the numbers once it's close */
export function GithubActivity() {
	const rootRef = useRef<HTMLParagraphElement>(null);
	const [latest, setLatest] = useState<Latest | null>(null);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		const root = rootRef.current;
		if (!root) {
			return;
		}
		const controller = new AbortController();
		const load = async () => {
			try {
				const response = await fetch(withBase("/api/github-activity"), {
					signal: controller.signal,
				});
				if (!response.ok) {
					throw new Error("GitHub activity couldn't load");
				}
				const data = (await response.json()) as { years: ActivityYear[] };
				const last = data.years.at(-1);
				if (!last) {
					throw new Error("GitHub activity is empty");
				}
				setLatest({ total: last.total, year: last.year });
			} catch {
				if (!controller.signal.aborted) {
					setFailed(true);
				}
			}
		};
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) {
					observer.disconnect();
					load();
				}
			},
			{ rootMargin: "320px" }
		);
		observer.observe(root);
		return () => {
			observer.disconnect();
			controller.abort();
		};
	}, []);

	let figure = <span>loading github contributions</span>;
	if (latest) {
		figure = (
			<span>
				<b>{number.format(latest.total)}</b> contributions on github in{" "}
				{latest.year}
			</span>
		);
	} else if (failed) {
		figure = <span>github</span>;
	}

	return (
		<p aria-live="polite" className="year-head s-github" ref={rootRef}>
			{figure}
			<ExternalLink className="ln a-about" href={LINKS.github}>
				github.com/ekakshjanweja
			</ExternalLink>
		</p>
	);
}
