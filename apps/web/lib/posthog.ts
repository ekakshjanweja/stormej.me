import { PostHog } from "posthog-node";

export default function PostHogClient() {
	const posthogClient = new PostHog(import.meta.env.VITE_POSTHOG_KEY ?? "", {
		flushAt: 1,
		flushInterval: 0,
		host: import.meta.env.VITE_POSTHOG_HOST,
	});

	return posthogClient;
}
