import { workerOrigin } from "./worker";

/** server-side only: a request to the api worker, path and query kept */
export async function workerFetch(
	pathAndQuery: string,
	init?: RequestInit
): Promise<Response> {
	if (import.meta.env.DEV) {
		return fetch(`${workerOrigin()}${pathAndQuery}`, init);
	}
	const { env } = await import("cloudflare:workers");
	const binding = (
		env as { SERVER?: { fetch: (request: Request) => Promise<Response> } }
	).SERVER;
	if (!binding) {
		return fetch(`${workerOrigin()}${pathAndQuery}`, init);
	}
	return binding.fetch(new Request(`https://stormej${pathAndQuery}`, init));
}
