import type { ReactNode } from "react";
import { Shots } from "@/components/site/shots";
import type { WorkImageAsset } from "@/lib/types/types";

/** one part of a story with its screens right under the words about them */
export function Spread({
	id,
	media,
	landscape = false,
	label,
	children,
}: {
	id?: string;
	media: WorkImageAsset[];
	landscape?: boolean;
	/** names the screens for screen readers */
	label: string;
	children: ReactNode;
}) {
	return (
		<section className="spread" id={id}>
			<div className="spread-text">{children}</div>
			<Shots images={media} label={label} landscape={landscape} />
		</section>
	);
}
