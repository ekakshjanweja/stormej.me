"use client";

import Link from "next/link";
import { useEffect } from "react";

/* a page that broke while rendering, inside the site's chrome: say so
   plainly, offer to try again, and a way home */
export default function ErrorPage({
	error,
	retry,
}: {
	error: unknown;
	retry: () => void;
}) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<div className="sj-page-head">
			<h1 className="sj-head">
				something broke
				<span aria-hidden="true" className="sj-stop" />
			</h1>
			<p className="sj-sub">
				this page didn't load. it's on my side, not yours.
			</p>
			<div className="flex flex-wrap gap-3">
				<button className="sj-btn sj-btn-go" onClick={retry} type="button">
					try again
				</button>
				<Link className="sj-btn" href="/">
					go home
				</Link>
			</div>
		</div>
	);
}
