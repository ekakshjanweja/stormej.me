import { createFileRoute } from "@tanstack/react-router";
import { cached } from "@/lib/cache";
import {
	fetchCommitsForDate,
	isValidContributionDate,
} from "@/lib/github-commits";

const SIX_HOURS = 60 * 60 * 6;

async function GET({ request }: { request: Request }) {
	const date = new URL(request.url).searchParams.get("date");

	if (!(date && isValidContributionDate(date))) {
		return Response.json({ error: "Invalid date" }, { status: 400 });
	}

	const commits = await cached(`github-commits:${date}`, SIX_HOURS, () =>
		fetchCommitsForDate(date)
	);

	return Response.json(
		{ commits },
		{
			headers: {
				"Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400",
			},
		}
	);
}

export const Route = createFileRoute("/api/contributions/commits")({
	server: { handlers: { GET } },
});
