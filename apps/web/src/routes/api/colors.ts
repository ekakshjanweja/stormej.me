import { createFileRoute } from "@tanstack/react-router";
import { forget } from "@/lib/cache";
import { normalizeColors } from "@/lib/site-colors";
import { COLORS_CACHE_KEY, getSiteColors } from "@/lib/site-colors.server";
import { workerFetch } from "@/lib/worker.server";

/**
 * Publish or reset the site colours from the vault. The worker does the auth
 * (it checks the vault cookie we forward) and storage; on success the cached
 * palette is dropped so the next request renders the new one.
 */
async function forward(request: Request, init: RequestInit) {
	const response = await workerFetch("/admin/colors", {
		...init,
		headers: {
			"Content-Type": "application/json",
			cookie: request.headers.get("cookie") ?? "",
		},
	});
	if (!response.ok) {
		return new Response(await response.text(), {
			headers: {
				"Content-Type":
					response.headers.get("Content-Type") ?? "application/json",
			},
			status: response.status,
		});
	}
	await forget(COLORS_CACHE_KEY);
	return null;
}

async function PUT({ request }: { request: Request }) {
	const body = (await request.json().catch(() => null)) as {
		colors?: unknown;
	} | null;
	if (!body?.colors) {
		return Response.json({ error: "missing colours" }, { status: 400 });
	}
	/* normalizeColors stamps the palette version 2, the only one the site applies */
	const colors = normalizeColors(body.colors);
	const failed = await forward(request, {
		body: JSON.stringify({ colors }),
		method: "PUT",
	});
	return failed ?? Response.json({ colors, ok: true });
}

async function DELETE({ request }: { request: Request }) {
	const failed = await forward(request, { method: "DELETE" });
	return failed ?? Response.json({ ok: true });
}

/** what's published now, for the vault editor to start from */
async function GET() {
	return Response.json({ colors: await getSiteColors() });
}

export const Route = createFileRoute("/api/colors")({
	server: { handlers: { DELETE, GET, PUT } },
});
