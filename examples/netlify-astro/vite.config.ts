import astro from "@astrojs/vite-plugin-astro";
import netlify from "@vite-deploy/netlify";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		astro(),
		netlify({
			output: "server",
			handlerEntrypoint: "./src/handler.ts",
		}),
	],
});
