import type { CSSProperties, ReactNode } from "react";
import { InlineClip } from "@/components/showcase/inline-clip";
import { Image } from "@/components/site/image";
import type { WorkImageAsset } from "@/lib/types/types";

/* one mount for every screenshot and clip on the site: the media fills its
   plate edge to edge on a fixed warm black with a hairline, so a dark
   product screen reads as a print on a board instead of a hole in the
   paper. a light/dark pair follows the theme */

const SIZE = 1200;

export function PlateImage({
	alt,
	priority = false,
	sizes = "(max-width: 900px) 100vw, 50vw",
	src,
}: {
	alt: string;
	priority?: boolean;
	sizes?: string;
	src: WorkImageAsset;
}) {
	if (typeof src === "string") {
		return (
			<Image
				alt={alt}
				height={SIZE}
				priority={priority}
				sizes={sizes}
				src={src}
				width={SIZE}
			/>
		);
	}
	return (
		<>
			<Image
				alt={alt}
				className="only-light"
				height={SIZE}
				priority={priority}
				sizes={sizes}
				src={src.light}
				width={SIZE}
			/>
			<Image
				alt={alt}
				className="only-dark"
				height={SIZE}
				sizes={sizes}
				src={src.dark}
				width={SIZE}
			/>
		</>
	);
}

/** a muted loop that plays while on screen; reduced motion keeps the poster */
export function PlateClip({
	label,
	poster,
	src,
}: {
	label: string;
	poster?: string;
	src: string;
}) {
	return <InlineClip label={label} poster={poster} src={src} />;
}

export function Plate({
	aspect,
	children,
	className,
}: {
	/** width / height; omit when the parent sets the shape */
	aspect?: number;
	children: ReactNode;
	className?: string;
}) {
	const style = aspect ? ({ aspectRatio: aspect } as CSSProperties) : undefined;
	return (
		<div className={className ? `plate ${className}` : "plate"} style={style}>
			{children}
		</div>
	);
}
