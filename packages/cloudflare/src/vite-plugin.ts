import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
	createPrerenderPlugin,
	VITE_ENVIRONMENT_NAMES,
	validatePlugin,
} from "@vite-deploy/internal-helpers";
import type { Plugin } from "vite";
import packageJson from "../package.json" with { type: "json" };
import type { Options } from "./types.js";

const PACKAGE_NAME = packageJson.name;

export function cloudflare({
	serverEnvironment: serverEnvironmentName = VITE_ENVIRONMENT_NAMES.server,
	...userOptions
}: Options): Array<Plugin> {
	if ("config" in userOptions) {
		throw new Error(
			"Move config to cloudflare() from @cloudflare/vite-plugin.",
		);
	}
	return [
		{
			name: `${PACKAGE_NAME}:config`,
			configResolved(config) {
				validatePlugin(config, "cloudflare");
				if (config.command !== "build") return;
				const server = config.environments[serverEnvironmentName];
				const assets = config.environments.client.build.outDir;
				if (
					server?.consumer !== "server" ||
					resolve(config.root, server.build.outDir) !==
						resolve(config.root, assets, "../bundle")
				) {
					throw new Error(
						`Set serverEnvironment to the Cloudflare viteEnvironment.name. "${serverEnvironmentName}" does not build the entry Worker.`,
					);
				}
			},
		},
		createPrerenderPlugin({
			userOptions,
			serverEnvironmentName,
			onBuildDone: async ({ output, serverEnvironment, clientEnvironment }) => {
				if (output === "static") {
					const bundleDir = resolve(
						serverEnvironment.config.root,
						serverEnvironment.config.build.outDir,
					);
					const configPath = resolve(dirname(bundleDir), "worker.config.json");
					const worker = JSON.parse(await readFile(configPath, "utf-8"));
					worker.manifest = undefined;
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
