import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { TrovePreview } from "@/components/trove/trove-preview";
import { listTrove } from "@/lib/trove";
import { TROVE_ENABLED } from "@/lib/trove-config";

const description = "flutter stuff i actually use. copy one file, ship.";

export const metadata: Metadata = {
	alternates: { canonical: "/trove" },
	description,
	openGraph: {
		description,
		images: [
			{
				alt: "stormej — trove",
				height: 630,
				url: "/og/trove",
				width: 1200,
			},
		],
		title: "trove | stormej",
		type: "website",
		url: "https://www.stormej.me/trove",
	},
	title: "trove",
	twitter: {
		description,
		images: ["/og/trove"],
		title: "trove | stormej",
	},
};

export default function Trove() {
	if (!TROVE_ENABLED) {
		notFound();
	}

	const items = listTrove();

	return (
		<div className="sj-column">
			<PageHead meta={`${items.length} pieces`} title="trove">
				{description}
			</PageHead>
			<ul className="sj-rows">
				{items.map((item) => (
					<li key={item.slug}>
						<TrovePreview demo={item.demo} surface="trove" title={item.title}>
							<Link className="sj-row" href={item.url}>
								<span aria-hidden="true" className="sj-sq" />
								<span className="sj-row-title">{item.title}</span>
								<span className="sj-row-meta">
									{item.sourceFile ?? item.tech.join(" / ")}
								</span>
								{(item.description ?? item.subtitle) && (
									<span className="sj-row-desc">
										{item.description ?? item.subtitle}
									</span>
								)}
							</Link>
						</TrovePreview>
					</li>
				))}
			</ul>
		</div>
	);
}
