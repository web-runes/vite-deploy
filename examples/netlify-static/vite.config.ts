import netlify from "@netlify/vite-plugin";
import deploy from "@vite-deploy/netlify";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		netlify({ build: { enabled: true } }),
		deploy({
			output: "static",
			prerender: {
				entrypoint: "./src/prerender.ts",
			},
			handlerEntrypoint: "./src/handler.ts",
		}),
	],
});
