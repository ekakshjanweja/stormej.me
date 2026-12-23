import type { CSSProperties } from "react";
import { PlateImage } from "@/components/site/plate";
import type { CloseUp as CloseUpData } from "@/lib/close-ups";

/** where the whole picture has to sit for a box of it to fill the frame */
const frame = (
	box: CloseUpData["box"],
	pictureWidth: number,
	name: string
) => ({
	[`--${name}left`]: `${(-box.x / box.width) * 100}%`,
	[`--${name}shape`]: box.width / box.height,
	[`--${name}top`]: `${(-box.y / box.height) * 100}%`,
	[`--${name}width`]: `${(pictureWidth / box.width) * 100}%`,
});

/** one part of a screenshot, large enough to read: the whole picture is
    there, sized and shifted so only the part shows */
export function CloseUp({ part }: { part: CloseUpData }) {
	const { alt, box, phone = box, picture } = part;
	const style = {
		...frame(box, picture.width, ""),
		...frame(phone, picture.width, "phone-"),
	} as CSSProperties;
	return (
		<div className="close-up" style={style}>
			<PlateImage
				alt={alt}
				sizes="(max-width: 900px) 200vw, 1600px"
				src={picture.src}
			/>
		</div>
	);
}

/** parts of a screenshot on one mat, each at its own size */
export function CloseUps({ parts }: { parts: CloseUpData[] }) {
	return (
		<div className="close-ups" data-count={parts.length}>
			{parts.map((part) => (
				<CloseUp key={part.alt} part={part} />
			))}
		</div>
	);
}
