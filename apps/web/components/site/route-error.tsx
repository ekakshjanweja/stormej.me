"use client";

import { useCallback } from "react";
import { Link } from "@/components/site/link";
import { StatePage } from "@/components/site/state-page";

/** what a route shows when it throws: say so plainly, offer a retry */
export default function RouteError({
	retry,
}: {
	error: unknown;
	retry: () => void;
}) {
	const onRetry = useCallback(() => retry(), [retry]);
	return (
		<StatePage
			actions={
				<>
					<button className="btn btn-solid" onClick={onRetry} type="button">
						try again
					</button>
					<Link className="ln" href="/">
						the front page
					</Link>
				</>
			}
			code="500"
			label="error"
			lede="something broke while this page was being put together. trying again usually fixes it; if it doesn't, the rest of the site still works."
			title="this page didn't load"
		/>
	);
}
