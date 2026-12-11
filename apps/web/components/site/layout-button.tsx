import { STRIP_LAYOUT } from "@/lib/layout";

/** the switch to strip, the sideways layout. the two layouts never
    share a document, so this is a plain link: it saves strip as this visitor's home and comes
    back to /, which then serves strip in place (lib/layout.ts) */
export function LayoutButton() {
	return (
		<a
			className="layout-btn"
			href={STRIP_LAYOUT}
			title="switch to the sideways layout"
		>
			<svg
				aria-hidden="true"
				fill="none"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="1.6"
				viewBox="0 0 24 24"
			>
				<rect height="14" rx="1.5" width="5" x="3" y="5" />
				<rect height="14" rx="1.5" width="5" x="10" y="5" />
				<path d="M17 5h2.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H17" />
			</svg>
			<span className="sr-only">switch to the sideways layout</span>
		</a>
	);
}
