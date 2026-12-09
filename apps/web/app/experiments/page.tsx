import type { Metadata } from "next";
import { PageHead } from "@/components/site/page-head";
import Home from "../(home)/page";
import { LoaderLab } from "./_components/loader-lab";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "experiments",
};

/**
 * A playground for home page loaders: each one plays over the real home
 * page, so what lands at the end is exactly what a visitor would see.
 */
export default function ExperimentsPage() {
	return (
		<>
			<PageHead
				area="pencil"
				label="experiments"
				lede="loaders for the front page. pick one and play it: it lands on the real page below, as a visitor would meet it."
				note="a playground, not in the nav"
				title="ways the front page could arrive"
			/>
			<div className="wrap lab-dock-slot">
				<LoaderLab />
			</div>
			<Home />
		</>
	);
}
