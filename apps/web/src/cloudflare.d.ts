/* the one piece of the workers runtime the site reaches for (lib/worker.ts).
   @cloudflare/workers-types would retype the dom globals strip relies on */
declare module "cloudflare:workers" {
	export const env: Record<string, unknown>;
}

/** cloudflare's per-request cache controls on fetch */
interface RequestInit {
	cf?: { cacheEverything?: boolean; cacheTtl?: number };
}
