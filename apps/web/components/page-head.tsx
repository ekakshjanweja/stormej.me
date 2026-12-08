import type { ReactNode } from "react";

/**
 * How every page opens: its title in the written face with the square for
 * a full stop, a line on what's here, and a quiet count or date.
 */
export function PageHead({
	children,
	meta,
	title,
}: {
	children?: ReactNode;
	meta?: ReactNode;
	title: string;
}) {
	return (
		<header className="sj-page-head">
			<h1 className="sj-head">
				{title}
				<span aria-hidden="true" className="sj-stop" />
			</h1>
			{children ? <p className="sj-sub">{children}</p> : null}
			{meta ? <p className="sj-meta">{meta}</p> : null}
		</header>
	);
}
