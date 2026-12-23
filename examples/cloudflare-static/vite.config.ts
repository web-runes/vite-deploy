import { cloudflare } from "@cloudflare/vite-plugin";
import deploy from "@vite-deploy/cloudflare";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		cloudflare({ inspectorPort: 0 }),
		deploy({
			output: "static",
			prerender: {
				entrypoint: "./src/prerender.ts",
			},
		}),
	],
});
