// Source: https://github.com/cloudflare/workers-sdk/blob/4d4d2c25e3a7b677ef1b9aa430e058cad9285558/packages/vite-plugin-cloudflare/src/build.ts

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { VITE_ENVIRONMENT_NAMES } from "@vite-deploy/internal-helpers";
import type {
	BuildEnvironment,
	Manifest,
	Plugin,
	ResolvedConfig,
	ViteBuilder,
} from "vite";
import packageJson from "../package.json" with { type: "json" };

const PACKAGE_NAME = packageJson.name;
const CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE = `virtual:${PACKAGE_NAME}/client-fallback-entry`;
const RESOLVED_CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE = `\0${CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE}`;

/**
 * A Vite plugin which coordinates the environments build and allows
 * building a Vite project without client assets.
 */
export function createBuildPlugin({
	clientFirst = false,
}: {
	clientFirst?: boolean;
} = {}): Plugin {
	return {
		name: `${PACKAGE_NAME}:build`,
		sharedDuringBuild: true,
		applyToEnvironment(environment) {
			return environment.name === VITE_ENVIRONMENT_NAMES.client;
		},
		resolveId: {
			filter: {
				id: new RegExp(`^(${CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE})$`),
			},
			handler() {
				return RESOLVED_CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE;
			},
		},
		load: {
			filter: {
				id: new RegExp(`^(${RESOLVED_CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE})$`),
			},
			handler() {
				return "";
			},
		},
		generateBundle(_, bundle) {
			for (const [file, chunk] of Object.entries(bundle)) {
				if (
					chunk.type === "chunk" &&
					chunk.facadeModuleId === RESOLVED_CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE
				)
					delete bundle[file];
			}
		},
		config(config) {
			if (config.builder?.buildApp) return;
			return {
				builder: {
					async buildApp(builder) {
						const serverEnv =
							builder.environments[VITE_ENVIRONMENT_NAMES.server];
						const clientEnv =
							builder.environments[VITE_ENVIRONMENT_NAMES.client];
						if (!serverEnv || !clientEnv) {
							throw new Error("Missing environments");
						}

						if (!clientFirst && !serverEnv.isBuilt) {
							await builder.build(serverEnv);
						}
						if (!clientEnv.isBuilt) {
							await buildClient(
								builder,
								clientEnv,
								clientFirst ? undefined : serverEnv,
							);
						}
						if (clientFirst && !serverEnv.isBuilt) {
							await builder.build(serverEnv);
						}
					},
				},
			};
		},
	};
}

async function buildClient(
	builder: ViteBuilder,
	client: BuildEnvironment,
	server: BuildEnvironment | undefined,
) {
	const { root, build, input } = client.config;
	const options = build.rolldownOptions;
	if (
		input ||
		options.input ||
		build.lib ||
		existsSync(join(root, "index.html"))
	) {
		await builder.build(client);
		return;
	}
	if (server && !getHasPublicAssets(builder.config)) {
		const directory = resolve(server.config.root, server.config.build.outDir);
		if (!getImportedAssetPaths(loadViteManifest(directory)).size) return;
	}
	options.input = CLIENT_FALLBACK_ENTRY_VIRTUAL_MODULE;
	options.logLevel = "silent";
	await builder.build(client);
}

function getHasPublicAssets({
	publicDir,
}: Pick<ResolvedConfig, "publicDir">): boolean {
	let hasPublicAssets = false;

	if (publicDir) {
		try {
			const files = readdirSync(publicDir);

			if (files.length) {
				hasPublicAssets = true;
			}
		} catch {}
	}

	return hasPublicAssets;
}

function getImportedAssetPaths(viteManifest: Manifest): Set<string> {
	const assetPaths = Object.values(viteManifest).flatMap(
		(chunk) => chunk.assets ?? [],
	);

	return new Set(assetPaths);
}

function loadViteManifest(directory: string) {
	const contents = readFileSync(
		join(directory, ".vite", "manifest.json"),
		"utf-8",
	);

	return JSON.parse(contents) as Manifest;
}
