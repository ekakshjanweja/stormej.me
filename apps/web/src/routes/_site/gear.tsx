import { createFileRoute } from "@tanstack/react-router";
import { PageHead, PageSection } from "@/components/site/page-head";
import { GEAR } from "@/lib/gear";
import { pageHead } from "@/lib/head";

const description = "the hardware i use day-to-day";

function Gear() {
	return (
		<>
			<PageHead
				area="pencil"
				label="gear"
				lede="the hardware i use day to day."
				note={`${GEAR.length} things on the desk`}
				title="what's on the desk"
			/>
			<PageSection area="pencil">
				<dl className="ledger">
					{GEAR.map(({ label, value }) => (
						<div key={label}>
							<dt>{label}</dt>
							<dd>{value}</dd>
						</div>
					))}
				</dl>
			</PageSection>
		</>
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
