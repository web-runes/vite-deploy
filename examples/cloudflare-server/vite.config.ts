import { cloudflare } from "@cloudflare/vite-plugin";
import deploy from "@vite-deploy/cloudflare";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		cloudflare(),
		deploy({
			output: "server",
		}),
	],
});
