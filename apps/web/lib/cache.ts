/* a value kept in cloudflare's edge cache for a while, so a page doesn't
   ask github or the api worker on every request. the cache api only works
   on a custom domain: on workers.dev, and in dev, every call loads afresh */

const CACHE_ORIGIN = "https://cache.stormej.me/";

function edgeCache(): Cache | null {
	if (typeof caches === "undefined" || !("default" in caches)) {
		return null;
	}
	return (caches as unknown as { default: Cache }).default;
}

const keyUrl = (key: string) => `${CACHE_ORIGIN}${encodeURIComponent(key)}`;

export async function cached<T>(
	key: string,
	ttlSeconds: number,
	load: () => Promise<T>
): Promise<T> {
	const cache = edgeCache();
	if (!cache) {
		return load();
	}
	const hit = await cache.match(keyUrl(key));
	if (hit) {
		return (await hit.json()) as T;
	}
	const value = await load();
	await cache.put(
		keyUrl(key),
		Response.json(value, {
			headers: { "Cache-Control": `public, max-age=${ttlSeconds}` },
		})
	);
	return value;
}

/** drops a cached value in this data centre; others age out on their own */
export async function forget(key: string): Promise<void> {
	await edgeCache()?.delete(keyUrl(key));
}
