import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "example-cloudflare",
		compatibilityDate: "2026-12-18",
		entrypoint: "./src/worker.ts",
	},
});
