import { Shots } from "@/components/site/shots";
import type { WorkImageAsset } from "@/lib/types/types";

/** the screens a story didn't place in a chapter */
export function Screens({
	images,
	title = "",
	landscape,
	sectionId,
}: {
	images?: WorkImageAsset[];
	title?: string;
	landscape?: boolean;
	sectionId?: string;
}) {
	if (!images || images.length === 0) {
		return null;
	}
	return (
		<section className="screens" id={sectionId}>
			<Shots images={images} label={title} landscape={landscape} />
		</section>
	);
}
