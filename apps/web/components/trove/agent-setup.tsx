"use client";

import { Check, Copy } from "lucide-react";
import { useCallback, useState } from "react";
import { track } from "@/lib/analytics";
import { feedback } from "@/lib/feedback";

const SITE = "https://www.stormej.me";

/**
 * Hands the reader a prompt to paste into their coding agent. The prompt points
 * at the entry's llms.txt rather than inlining the source, so the paste stays
 * short and the agent fetches the current version.
 */
export function AgentSetup({ slug, title }: { slug: string; title: string }) {
	const [copied, setCopied] = useState(false);
	const docUrl = `${SITE}/trove/${slug}/llms.txt`;

	// Deliberately thin. The llms.txt carries the actual instructions, so this
	// only has to get the agent to fetch it.
	const prompt = [
		`fetch ${docUrl} and follow the instructions in it to integrate ${title} into this codebase.`,
		"",
		"that file contains the task, the setup steps, the constraints, and the",
		"complete source. do not guess at any of it.",
	].join("\n");

	const copy = useCallback(async () => {
		try {
			await navigator.clipboard.writeText(prompt);
		} catch {
			const area = document.createElement("textarea");
			area.value = prompt;
			area.setAttribute("readonly", "");
			area.style.position = "fixed";
			area.style.opacity = "0";
			document.body.appendChild(area);
			area.select();
			document.execCommand("copy");
			document.body.removeChild(area);
		}
		setCopied(true);
		feedback("copy");
		track("trove_agent_prompt_copied", { slug });
		setTimeout(() => setCopied(false), 2000);
	}, [prompt, slug]);

	const runCopy = useCallback(() => {
		copy();
	}, [copy]);

	return (
		<div className="agent-setup">
			{/* silent: the copy itself sounds, once it's done */}
			<button
				className="btn btn-solid"
				data-silent=""
				onClick={runCopy}
				type="button"
			>
				{copied ? (
					<Check aria-hidden className="size-4" />
				) : (
					<Copy aria-hidden className="size-4" />
				)}
				{copied ? "copied, paste it in" : "copy prompt for your agent"}
			</button>
			<a className="ln" href={`/trove/${slug}/llms.txt`}>
				llms.txt
			</a>
			<span aria-live="polite" className="sr-only">
				{copied ? "prompt copied" : ""}
			</span>
		</div>
	);
}
