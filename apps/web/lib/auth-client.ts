import { createAuthClient } from "better-auth/react";

/**
 * The worker owns better-auth, but the site forwards /api/auth/* to it (see
 * src/server.ts), so the browser always talks to its own origin and the
 * session cookie stays first party.
 *
 * better-auth parses this at module scope, including during server
 * rendering, so it has to be absolute even where there is no origin yet.
 */
function authBaseUrl() {
	if (typeof window !== "undefined") {
		return `${window.location.origin}/api/auth`;
	}

	return import.meta.env.DEV
		? "http://localhost:3000/api/auth"
		: "https://www.stormej.me/api/auth";
}

export const authClient = createAuthClient({
	baseURL: authBaseUrl(),
});

export const { signIn, signOut, useSession, getSession } = authClient;
