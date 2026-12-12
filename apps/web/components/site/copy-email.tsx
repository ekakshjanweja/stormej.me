"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { writeToClipboard } from "@/components/mdx/copy-file";
import { track } from "@/lib/analytics";
import { feedback } from "@/lib/feedback";

const NOTE_MS = 1800;

/** the address as a button: pressed, it lands on the clipboard and says so
    above itself, so the sentence around it never reflows. where copying is
    refused it opens the mail app instead */
export function CopyEmail({ address }: { address: string }) {
	const [copied, setCopied] = useState(false);
	const timer = useRef<number | undefined>(undefined);

	useEffect(() => () => window.clearTimeout(timer.current), []);

	const copy = useCallback(async () => {
		track("cta_clicked", { location: "hero", target: "email" });
		if (!(await writeToClipboard(address))) {
			window.location.href = `mailto:${address}`;
			return;
		}
		feedback("copy");
		setCopied(true);
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setCopied(false), NOTE_MS);
	}, [address]);

	return (
		<span className="copy-email">
			<button className="ln" onClick={copy} type="button">
				{address}
			</button>
			<span className="copy-note" data-on={copied || undefined} role="status">
				{copied ? "copied" : ""}
			</span>
		</span>
	);
}
