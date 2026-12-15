import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";

const description =
	"what stormej.me collects, what it stores and what it ignores. the short version.";

export const metadata: Metadata = {
	alternates: { canonical: "/privacy" },
	description,
	openGraph: {
		description,
		title: "privacy | stormej",
		type: "website",
		url: "https://www.stormej.me/privacy",
	},
	title: "privacy",
	twitter: {
		description,
		title: "privacy | stormej",
	},
};

const sections = [
	{
		body: "this is a personal site. the vault behind /vault is private admin storage, not a public product. i do not sell your data. there is nothing interesting enough to sell.",
		title: "the short version",
	},
	{
		body: "the vault unlocks with a private access key known only to me. a successful unlock sets a first-party HttpOnly cookie on stormej.me so the browser can call admin endpoints. visitors never create accounts, and i do not collect google profile data for vault access.",
		title: "vault access",
	},
	{
		body: "files uploaded to the vault live in a private cloudflare r2 bucket. public reads under /files are only for objects i choose to expose (like a resume). everything else stays behind the vault cookie.",
		title: "vault files",
	},
	{
		body: "the site may use posthog for anonymous-ish product analytics (page views, basic usage). you can block it with usual tracker / cookie controls. analytics is not tied to vault file contents.",
		title: "analytics",
	},
	{
		body: "live cursors on some pages use a websocket to a cloudflare durable object. that traffic is ephemeral presence, not an identity dossier.",
		title: "realtime",
	},
	{
		body: "the vault cookie lasts until i sign out or it expires. if you have a privacy question, email me.",
		title: "retention & contact",
	},
];

export default function PrivacyPage() {
	return (
		<LegalPage
			label="privacy"
			lede="last updated august 2026. written for humans, not for a compliance team with a word count quota."
			other={{ href: "/terms", title: "terms" }}
			sections={sections}
			title="what gets collected, what stays private, and what i ignore on purpose."
		/>
	);
}
