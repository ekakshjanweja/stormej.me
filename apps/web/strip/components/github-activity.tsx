import { YearGraph, type YearGraphData } from "@/components/home/year-graph";

/** the year on github, the same figure, streaks and graph as the classic
    home's (components/home/year-graph.tsx), read by the same loader, so
    the two never disagree */
export function GithubActivity({ github }: { github: YearGraphData | null }) {
	return <YearGraph className="s-github" data={github} />;
}
