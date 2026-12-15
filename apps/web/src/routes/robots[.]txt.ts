import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/head";

const AI_CRAWLERS = [
	"GPTBot",
	"OAI-SearchBot",
	"ChatGPT-User",
	"ClaudeBot",
	"Claude-Web",
	"anthropic-ai",
	"PerplexityBot",
	"Perplexity-User",
	"Google-Extended",
	"Applebot-Extended",
	"CCBot",
	"Bytespider",
	"Amazonbot",
	"cohere-ai",
	"DuckAssistBot",
	"MistralAI-User",
	"YouBot",
];

const ROBOTS = [
	"User-Agent: *",
	"Allow: /",
	"Disallow: /api/",
	"Disallow: /og/",
	"",
	...AI_CRAWLERS.flatMap((agent) => [`User-Agent: ${agent}`, "Allow: /", ""]),
	`Host: ${SITE_URL}`,
	`Sitemap: ${SITE_URL}/sitemap.xml`,
	"",
].join("\n");

export const Route = createFileRoute("/robots.txt")({
	server: {
		handlers: {
			GET: () =>
				new Response(ROBOTS, {
					headers: { "Content-Type": "text/plain; charset=utf-8" },
				}),
		},
	},
});
