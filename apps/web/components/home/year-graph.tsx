import { getGithubContributions } from "@/lib/contributions";

/** what the year shows when github's numbers don't come back */
export function YearUnavailable() {
	return (
		<div className="year">
			<p className="year-head">
				<span>github's activity isn't answering right now.</span>
				<a
					className="ln"
					href="https://github.com/ekakshjanweja"
					rel="noopener noreferrer"
					target="_blank"
				>
					see it on github
				</a>
			</p>
		</div>
	);
}

/** the year on github as one figure in the house style: the count in the
    serif, what it counts in the text face, the profile on an ink stroke.
    no grid of squares (ekaksh's constraint: that was the rejected look) */
export async function YearGraph() {
	let data: Awaited<ReturnType<typeof getGithubContributions>> | null = null;
	try {
		data = await getGithubContributions();
	} catch {
		data = null;
	}
	if (!data) {
		return <YearUnavailable />;
	}
	const year = data.defaultYear;
	const total = data.totalsByYear[year] ?? 0;
	return (
		<div className="year">
			<p className="year-figure">
				<b>{total.toLocaleString("en-US")}</b>
				<span>contributions on github in {year}</span>
			</p>
			<a
				className="ln"
				href="https://github.com/ekakshjanweja"
				rel="noopener noreferrer"
				target="_blank"
			>
				github.com/ekakshjanweja
			</a>
		</div>
	);
}
