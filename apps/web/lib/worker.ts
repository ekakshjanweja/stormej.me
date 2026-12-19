/* the api worker (apps/server, deployed by packages/infra). in production
   the site reaches it over the SERVER service binding (wrangler.jsonc); in
   dev, over http on its local port */

const TRAILING_SLASH = /\/$/;

export function workerOrigin(): string {
	const configured = import.meta.env.VITE_WORKER_URL as string | undefined;
	if (configured) {
		return configured.replace(TRAILING_SLASH, "");
	}
	return import.meta.env.DEV
		? "http://localhost:8787"
		: "https://stormej.jekaksh.workers.dev";
}
