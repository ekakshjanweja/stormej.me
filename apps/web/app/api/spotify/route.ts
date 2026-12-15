import type { SpotifyStatus, SpotifyTrack } from "@/lib/strip/spotify";

/* what's playing, from the stormej worker (apps/server, routes/spotify),
   which holds the spotify secrets. spotify's web api stopped handing out
   preview clips, but its embed page still carries each song's 30 second
   clip, so any track without one gets it from there. the embed page sends
   no cors headers, so this has to happen on the server, not in the
   visitor's browser (lib/previews.ts still asks itunes there for any
   track this misses) */
const WORKER_URL = (
	process.env.NEXT_PUBLIC_WORKER_URL ??
	(process.env.NODE_ENV === "development"
		? "http://localhost:8787"
		: "https://stormej.jekaksh.workers.dev")
).replace(/\/$/, "");

const WORKER_TIMEOUT_MS = 6000;
const EMBED_TIMEOUT_MS = 4000;
/* a song's clip doesn't change; keep found ones for a day */
const EMBED_CACHE_SECONDS = 86_400;
const TRACK_ID = /open\.spotify\.com\/track\/([A-Za-z0-9]+)/;
const PREVIEW = /https:\/\/p\.scdn\.co\/mp3-preview\/[A-Za-z0-9]+/;

const embedPreview = async (url: string): Promise<string | null> => {
	const id = TRACK_ID.exec(url)?.[1];
	if (!id) {
		return null;
	}
	try {
		const response = await fetch(`https://open.spotify.com/embed/track/${id}`, {
			headers: { "User-Agent": "Mozilla/5.0" },
			next: { revalidate: EMBED_CACHE_SECONDS },
			signal: AbortSignal.timeout(EMBED_TIMEOUT_MS),
		});
		if (!response.ok) {
			return null;
		}
		return PREVIEW.exec(await response.text())?.[0] ?? null;
	} catch {
		return null;
	}
};

const fill = async (track: SpotifyTrack): Promise<SpotifyTrack> =>
	track.preview ? track : { ...track, preview: await embedPreview(track.url) };

export async function GET() {
	try {
		const response = await fetch(`${WORKER_URL}/spotify`, {
			cache: "no-store",
			signal: AbortSignal.timeout(WORKER_TIMEOUT_MS),
		});
		if (!response.ok) {
			throw new Error(`The Spotify worker answered ${response.status}.`);
		}
		const status = (await response.json()) as SpotifyStatus;
		const [track, top] = await Promise.all([
			status.track ? fill(status.track) : null,
			Promise.all(status.top.map(fill)),
		]);
		return Response.json(
			{ ...status, top, track },
			{ headers: { "Cache-Control": "no-store" } }
		);
	} catch {
		return Response.json(
			{ error: "Spotify couldn't be reached. Try again in a moment." },
			{ headers: { "Cache-Control": "no-store" }, status: 503 }
		);
	}
}
