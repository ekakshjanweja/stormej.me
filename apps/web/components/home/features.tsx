import Link from "next/link";
import type { CSSProperties } from "react";
import { Plate, PlateClip, PlateImage } from "@/components/site/plate";
import type { Feature } from "@/lib/showcase";

/* a few projects, each given room: one film or one still, large, on a mat
   tinted with an ink of its own, and under it the name, one line, the
   year and kind, and the way in. the first runs the column's width, the
   next two share a row. every frame has one shape, so a project's cover
   can be swapped in its content file without the layout moving */

function FeatureMedia({ feature }: { feature: Feature }) {
	const { cover, name, line } = feature;
	const label = `${name}: ${line}`;
	if (cover.kind === "video") {
		return <PlateClip label={label} poster={cover.poster} src={cover.src} />;
	}
	return (
		<PlateImage
			alt={label}
			sizes="(max-width: 900px) 100vw, 60vw"
			src={cover.dark ? { dark: cover.dark, light: cover.src } : cover.src}
		/>
	);
}

export function Features({ items }: { items: Feature[] }) {
	return (
		<ol className="features">
			{items.map((feature, index) => (
				<li
					className={index === 0 ? "feature feature-lead" : "feature"}
					key={feature.slug}
				>
					<Link className="feature-link" href={feature.href}>
						<div
							className="feature-mat"
							style={{ "--m": `var(--ink-${feature.ink})` } as CSSProperties}
						>
							<Plate className="feature-frame">
								<FeatureMedia feature={feature} />
							</Plate>
						</div>
						<div className="feature-text">
							<h3 className="feature-name">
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
