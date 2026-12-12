import { getYearTotal } from "@/lib/strip/github-activity";
import { Home } from "../_components/home";

/* re-read as often as stormej.me's home (600s), so after a UTC midnight
   both move to the new day's figure within the same few minutes */
export const revalidate = 600;

export default async function StripHome() {
	return <Home github={await getYearTotal()} />;
}
