import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";

const description = "the hardware i use day-to-day";

export const metadata: Metadata = {
	alternates: { canonical: "/gear" },
	description,
	openGraph: {
		description,
		images: [
			{
				alt: "stormej — gear",
				height: 630,
				url: "/og/gear",
				width: 1200,
			},
		],
		title: "gear | stormej",
		type: "website",
		url: "https://www.stormej.me/gear",
	},
	title: "gear",
	twitter: {
		description,
		images: ["/og/gear"],
		title: "gear | stormej",
	},
};

const gear = [
	{ label: "laptop", value: "m4 pro macbook pro base/g14'21" },
	{ label: "keyboard", value: "aula f75 pro" },
	{ label: "mouse", value: "logitech g304" },
	{ label: "pc", value: "7600-4060-32gb_ddr5" },
	{ label: "monitor", value: "gigabyte g24f2" },
	{ label: "headphones", value: "soundcore q20i" },
	{ label: "mic", value: "fifine at6" },
	{ label: "webcam", value: "lenovo 300" },
	{ label: "mobile", value: "pixel 10" },
	{ label: "typing 30s", value: "86wpm" },
];

export default function Gear() {
	return (
		<div className="sj-column">
			<PageHead title="gear">{description}</PageHead>
			<dl className="sj-rows">
				{gear.map(({ label, value }) => (
					<div className="sj-row" key={label}>
						<dt className="sj-row-meta">{label}</dt>
						<dd className="sj-row-title m-0 font-normal">{value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}
