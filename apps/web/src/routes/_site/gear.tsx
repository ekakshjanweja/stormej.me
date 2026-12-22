import { createFileRoute } from "@tanstack/react-router";
import { GEAR } from "@/lib/gear";
import { pageHead } from "@/lib/head";

const description = "the hardware i use day-to-day";

function Gear() {
	return (
		<div className="wrap desk a-pencil">
			<header className="desk-head">
				<h1 className="page-title">what's on the desk</h1>
				<div className="home-tag draw">
					<span className="mark">gear</span>
					<p className="note">
						{GEAR.length} things on the desk. the hardware i use day to day.
					</p>
				</div>
			</header>
			<dl className="desk-grid">
				{GEAR.map(({ label, value }) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}

export const Route = createFileRoute("/_site/gear")({
	component: Gear,
	head: () =>
		pageHead({
			description,
			image: "/og/gear.png",
			path: "/gear",
			title: "gear",
		}),
});
