import type { CSSProperties, ImgHTMLAttributes, Ref } from "react";

const FILL: CSSProperties = {
	color: "transparent",
	height: "100%",
	inset: 0,
	position: "absolute",
	width: "100%",
};

export type ImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
	src: string;
	alt: string;
	/** cover the positioned parent, like next/image's fill */
	fill?: boolean;
	/** above the fold: load now, at high priority */
	priority?: boolean;
	/** kept for call sites written for next/image; images are served as is */
	quality?: number;
	unoptimized?: boolean;
	ref?: Ref<HTMLImageElement>;
};

/** the <img> next/image wrote with optimisation off (the site never used
    its resizer): lazy unless priority, async decoding, fill as a style */
export function Image({
	fill,
	priority,
	quality: _quality,
	unoptimized: _unoptimized,
	loading,
	style,
	...props
}: ImageProps) {
	return (
		// biome-ignore lint/a11y/useAltText: alt is required by ImageProps and spread below
		// biome-ignore lint/correctness/useImageSize: width and height come from the call site, or fill sizes it
		<img
			decoding="async"
			fetchPriority={priority ? "high" : undefined}
			loading={loading ?? (priority ? "eager" : "lazy")}
			style={fill ? { ...FILL, ...style } : style}
			{...props}
		/>
	);
}
