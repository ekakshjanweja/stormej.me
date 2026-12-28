"use client";

import { Check, ChevronRight, Copy } from "lucide-react";
import { type ReactNode, useCallback, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { feedback } from "@/lib/feedback";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "failed";

// navigator.clipboard is missing on insecure origins (a phone hitting the dev
// server over http, say) and throws if the document isn't focused.
const writeToClipboard = async (text: string) => {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		const area = document.createElement("textarea");
		area.value = text;
		area.setAttribute("readonly", "");
		area.style.position = "fixed";
		area.style.opacity = "0";
		document.body.appendChild(area);
		area.select();
		const ok = document.execCommand("copy");
		document.body.removeChild(area);
		return ok;
	}
};

const COPY_LABEL = {
	copied: "copied",
	failed: "failed",
	idle: "copy",
} as const;

export function CopyFile({
	name,
	lines,
	className,
	children,
}: {
	name?: string;
	lines?: number;
	className?: string;
	children: ReactNode;
}) {
	const [state, setState] = useState<CopyState>("idle");
	const [open, setOpen] = useState(false);
	const toggleOpen = useCallback(() => setOpen((v) => !v), []);
	const codeRef = useRef<HTMLDivElement>(null);
	const fileName = name ?? "file";

	const copy = useCallback(async () => {
		const source = codeRef.current?.querySelector("pre")?.textContent;
		if (source) {
			const ok = await writeToClipboard(source);
			setState(ok ? "copied" : "failed");
			if (ok) {
				feedback("copy");
			}
			if (ok) {
				track("trove_file_copied", { file: fileName });
			}
		} else {
			setState("failed");
		}
		setTimeout(() => setState("idle"), 2000);
	}, [fileName]);

	const runCopy = useCallback(() => {
		copy();
	}, [copy]);

	return (
		<div className={cn("copy-file", className)}>
			<div className="copy-file-head">
				<span className="copy-file-name">{fileName}</span>
				{lines ? <span className="label">{lines} lines</span> : null}
				{/* silent: the copy itself sounds, once it's done */}
				<button
					className="btn btn-line btn-sm"
					data-silent=""
					onClick={runCopy}
					type="button"
				>
					{state === "copied" ? (
						<Check aria-hidden className="size-3.5" />
					) : (
						<Copy aria-hidden className="size-3.5" />
					)}
					{COPY_LABEL[state]}
				</button>
			</div>

			<button
				aria-expanded={open}
				className="copy-file-toggle"
				onClick={toggleOpen}
				type="button"
			>
				<ChevronRight
					aria-hidden
					className={cn("copy-file-chevron size-3.5", open && "is-open")}
				/>
				{open ? "hide code" : "show code"}
			</button>

			{/* kept mounted so copy works while collapsed */}
			<div className="copy-file-code" hidden={!open} ref={codeRef}>
				{children}
			</div>
		</div>
	);
}
