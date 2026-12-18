import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { cloudflare as cloudflarePlugin } from "@cloudflare/vite-plugin";
import {
	createPrerenderPlugin,
	VITE_ENVIRONMENT_NAMES,
} from "@vite-deploy/internal-helpers";
import type { Plugin } from "vite";
import type { Options } from "./types.js";

export function cloudflare({ config, ...userOptions }: Options): Array<Plugin> {
	return [
		...cloudflarePlugin({
			inspectorPort: process.env.CLOUDFLARE_VITE_BUILD ? 0 : undefined,
			...config,
			viteEnvironment: { name: VITE_ENVIRONMENT_NAMES.server },
		}),
		createPrerenderPlugin({
			userOptions,
			onBuildDone: async ({ output, serverEnvironment, clientEnvironment }) => {
				if (output === "static") {
					const bundleDir = resolve(
						serverEnvironment.config.root,
						serverEnvironment.config.build.outDir,
					);
					const configPath = resolve(dirname(bundleDir), "worker.config.json");
					const worker = JSON.parse(await readFile(configPath, "utf-8"));
					worker.manifest = undefined;
					await rm(bundleDir, { force: true, recursive: true });
					await writeFile(configPath, JSON.stringify(worker));
					return;
				}

				// Inject headers
				const headersPath = resolve(
					clientEnvironment.config.root,
					clientEnvironment.config.build.outDir,
					"_headers",
				);
				const rule = `/${clientEnvironment.config.build.assetsDir}/*`;
				let headers = "";
				try {
					headers = await readFile(headersPath, "utf-8");
				} catch {
					// Doesn't exist yet
				}
				if (headers.includes(rule)) {
					clientEnvironment.logger.warn(
						`Rule for ${rule} already defined in _headers. Skipping static assets cache rule.`,
					);
					return;
				}
				headers += `\n${rule}\n  Cache-Control: public, max-age=31536000, immutable\n`;
				await mkdir(dirname(headersPath), { recursive: true });
				await writeFile(headersPath, headers.trim(), "utf-8");
			},
		}),
	];
}
