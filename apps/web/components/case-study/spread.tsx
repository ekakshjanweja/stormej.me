import type { ReactNode } from "react";
import { Shots } from "@/components/site/shots";
import type { CloseUp } from "@/lib/close-ups";
import type { WorkImageAsset } from "@/lib/types/types";
import { CloseUps } from "./close-up";

/** one part of a story with its screens right under the words about them */
export function Spread({
	id,
	media,
	landscape = false,
	label,
	closeUps,
	children,
}: {
	id?: string;
	media: WorkImageAsset[];
	landscape?: boolean;
	/** names the screens for screen readers */
	label: string;
	/** parts of the screen to show up close, in place of the whole of it */
	closeUps?: CloseUp[];
	children: ReactNode;
}) {
	return (
		<section className="spread" id={id}>
			<div className="spread-text">{children}</div>
			{closeUps ? (
				<CloseUps parts={closeUps} />
			) : (
				<Shots images={media} label={label} landscape={landscape} />
			)}
		</section>
	);
}
