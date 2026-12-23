import type { CSSProperties } from "react";
import { Image } from "@/components/site/image";
import { Link } from "@/components/site/link";
import { Plate, PlateClip, PlateImage } from "@/components/site/plate";
import { cropFor } from "@/lib/cover-crops";
import type { Feature } from "@/lib/showcase";

/* a few projects, each given room: one film or one still, large, on a mat
   tinted with the projects' ink, and under it the name, one line, the
   year and kind, and the way in. the first runs the column's width, the
   next two share a row. every frame has one shape, so a project's cover
   can be swapped in its content file without the layout moving. on the
   home page they're `compact`: three the same size in a row, a preview
   of the projects page rather than the projects page itself */

function FeatureMedia({
	compact,
	feature,
}: {
	compact: boolean;
	feature: Feature;
}) {
	const { cover, name, line } = feature;
	const label = `${name}: ${line}`;
	if (cover.kind === "video") {
		return <PlateClip label={label} poster={cover.poster} src={cover.src} />;
	}
	return (
		<PlateImage
			alt={label}
			sizes={
				compact
					? "(max-width: 640px) 40vw, 30vw"
					: "(max-width: 900px) 100vw, 60vw"
			}
			src={cover.dark ? { dark: cover.dark, light: cover.src } : cover.src}
		/>
	);
}

/* the app's icon beside its name, or its first letter on its colour while
   it has none. decoration: the name says it */
function FeatureIcon({ feature }: { feature: Feature }) {
	if (feature.icon) {
		return (
			<Image
				alt=""
				className="feature-icon"
				height={64}
				src={feature.icon}
				width={64}
			/>
		);
	}
	return (
		<span
			aria-hidden="true"
			className="feature-icon feature-icon-letter"
			style={{ background: feature.accent } as CSSProperties}
		>
			<span className="feature-icon-char">{feature.name.charAt(0)}</span>
		</span>
	);
}

export function Features({
	compact = false,
	items,
}: {
	compact?: boolean;
	items: Feature[];
}) {
	return (
		<ol className={compact ? "features features-compact" : "features"}>
			{items.map((feature, index) => (
				<li
					className={
						index === 0 && !compact ? "feature feature-lead" : "feature"
					}
					key={feature.slug}
				>
					<Link className="feature-link" href={feature.href}>
						<div
							className="feature-mat"
							style={cropFor(feature.slug, compact ? "small" : "full")}
						>
							<Plate className="feature-frame cropped">
								<FeatureMedia compact={compact} feature={feature} />
							</Plate>
						</div>
						<div className="feature-text">
							<h3 className="feature-name">
								<FeatureIcon feature={feature} />
								<span className="hl">{feature.name}</span>
							</h3>
							<p className="feature-meta">
								{[feature.year, feature.kind].filter(Boolean).join(" · ")}
							</p>
							<p className="feature-line">{feature.line}</p>
							<p className="feature-go">
								the case study{" "}
								<span aria-hidden="true" className="go-arrow">
									→
								</span>
							</p>
						</div>
					</Link>
				</li>
			))}
		</ol>
	);
}
