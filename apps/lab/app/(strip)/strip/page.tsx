import { getYearTotal } from "@/lib/github-activity";
import { Home } from "./_components/home";

export default async function StripHome() {
	return <Home github={await getYearTotal()} />;
}
