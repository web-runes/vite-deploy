import astro from "@astrojs/vite-plugin-astro";
import netlify from "@netlify/vite-plugin";
import deploy from "@vite-deploy/netlify";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		astro(),
		netlify({ build: { enabled: true } }),
		deploy({
			output: "server",
			handlerEntrypoint: "./src/handler.ts",
		}),
	],
});
