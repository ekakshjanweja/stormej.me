import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import mdx from "fumadocs-mdx/vite";
import { defineConfig } from "vite";
// biome-ignore lint/performance/noNamespaceImport: fumadocs-mdx takes the whole config module
import * as MdxConfig from "./source.config.ts";

export default defineConfig({
	plugins: [
		mdx(MdxConfig),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tailwindcss(),
		tanstackStart(),
		react(),
	],
	resolve: { tsconfigPaths: true },
	server: { port: 3000 },
});
