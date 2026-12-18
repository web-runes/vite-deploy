import astro from "@astrojs/vite-plugin-astro";
import cloudflare from "@vite-deploy/cloudflare";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		astro(),
		cloudflare({
			output: "server",
		}),
	],
});
