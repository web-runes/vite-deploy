import astro from "@astrojs/vite-plugin-astro";
import { cloudflare } from "@cloudflare/vite-plugin";
import deploy from "@vite-deploy/cloudflare";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		astro(),
		cloudflare(),
		deploy({
			output: "server",
		}),
	],
});
