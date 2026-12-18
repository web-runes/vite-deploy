import astro from "@astrojs/vite-plugin-astro";
import node from "@vite-deploy/node";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		astro(),
		node({
			output: "server",
			handlerEntrypoint: "./src/handler.ts",
			serverEntrypoint: "./src/server.ts",
		}),
	],
});
