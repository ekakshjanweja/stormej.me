import type { WorkImageAsset } from "@/lib/types/types";
import { Plate, PlateImage } from "./plate";

const PHONE = 1170 / 2532;

const nameOf = (asset: WorkImageAsset) =>
	(typeof asset === "string" ? asset : asset.light).split("/").pop() ?? "";

/** a set of screens on plates: phone screens three to a row at their true
    shape, desktop shots the full measure. no device frames: the plate is
    the frame, the same one the home's wall uses */
export function Shots({
	images,
	label,
	landscape = false,
}: {
	images?: WorkImageAsset[];
	/** what the screens are of, for their alt text */
	label: string;
	landscape?: boolean;
}) {
	if (!images || images.length === 0) {
		return null;
	}
	return (
		<ul
			aria-label={`${label}, screens`}
			className={landscape ? "shots shots-wide" : "shots"}
			data-count={images.length}
		>
			{images.map((asset, index) => (
				<li key={nameOf(asset)}>
					<Plate aspect={landscape ? undefined : PHONE}>
						<PlateImage
							alt={`${label}, screen ${index + 1} of ${images.length}`}
							sizes={
								landscape
									? "(max-width: 900px) 100vw, 700px"
									: "(max-width: 640px) 50vw, 240px"
							}
							src={asset}
						/>
					</Plate>
				</li>
			))}
		</ul>
	);
}
