import astro from "@astrojs/vite-plugin-astro";
import vercel from "@vite-deploy/vercel";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		astro(),
		vercel({
			output: "server",
			handlerEntrypoint: "./src/handler.ts",
		}),
	],
});
