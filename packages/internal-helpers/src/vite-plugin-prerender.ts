// Source: https://github.com/TanStack/router/blob/7fa0f39cabf4407aa1cb99e369566e8ea85554a2/packages/start-plugin-core/src/vite/prerender.ts

import { rm, rmdir } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";
import { styleText } from "node:util";
import { type BuildEnvironment, type Plugin, preview } from "vite";
import packageJson from "../package.json" with { type: "json" };
import { VITE_ENVIRONMENT_NAMES } from "./constants.js";
import { prerenderedPages } from "./prerendered-pages.js";
import type { PrerenderOptions } from "./types.js";
import {
	getRouteFilename,
	getStaticPaths,
	getTimeStat,
	importBuildEntry,
	isRedirectResponse,
	localFetch,
	normalizePaths,
} from "./utils.js";

const PACKAGE_NAME = packageJson.name;
const PRERENDER_INPUT = "prerender";
const ENTRYPOINT_VIRTUAL_MODULE = `virtual:${PACKAGE_NAME}/entrypoint`;
const SINGLE_ENTRY = `virtual:${PACKAGE_NAME}/single-entry`;

function createPrerenderEntry(handler: Options["singleEntry"]) {
	if (handler) {
		return {
			name: handler.name,
			exportName: "prerender",
			serverInput: { [handler.name]: handler.id },
			prerenderInput: { [handler.name]: SINGLE_ENTRY },
			source: `export { default } from ${JSON.stringify(handler.id)};
				export { default as prerender } from "${ENTRYPOINT_VIRTUAL_MODULE}";`,
		};
	}
	return {
		name: PRERENDER_INPUT,
		exportName: "default",
		prerenderInput: { [PRERENDER_INPUT]: ENTRYPOINT_VIRTUAL_MODULE },
	};
}

async function removeTemporaryFiles(directory: string, files: Set<string>) {
	const folders = new Set<string>();
	for (const file of files) {
		const path = resolve(directory, file);
		if (!path.startsWith(`${directory}${sep}`)) continue;
		await rm(path, { force: true });
		for (
			let folder = dirname(path);
			folder !== directory;
			folder = dirname(folder)
		) {
			folders.add(folder);
		}
	}
	for (const folder of [...folders].sort().reverse().concat(directory)) {
		await rmdir(folder).catch((error) => {
			if (error.code !== "ENOTEMPTY" && error.code !== "ENOENT") throw error;
		});
	}
}

interface Options {
	/**
	 * Prerender related options, from the user.
	 */
	userOptions: PrerenderOptions;
	serverEnvironmentName?: string;
	singleEntry?: { name: string; id: string };
	/**
	 * A hook that fires when a build is done.
	 */
	onBuildDone?: (params: {
		output: PrerenderOptions["output"];
		serverEnvironment: BuildEnvironment;
		clientEnvironment: BuildEnvironment;
	}) => void | Promise<void>;
}

/**
 * A Vite plugin which handles prerendering.
 */
export function createPrerenderPlugin({
	userOptions,
	serverEnvironmentName = VITE_ENVIRONMENT_NAMES.server,
	singleEntry,
	onBuildDone,
}: Options): Plugin {
	const prerenderOptions =
		userOptions.output === "server" ? undefined : userOptions.prerender;
	const entry = createPrerenderEntry(singleEntry);
	let isPrerenderBuild = !!prerenderOptions;
	const temporaryFiles = new Map<string, Set<string>>();
	let cleanup: Promise<void> | undefined;

	return {
		name: `${PACKAGE_NAME}:prerender`,
		enforce: "post",
		sharedDuringBuild: true,
		configEnvironment(name, config) {
			if (name !== serverEnvironmentName) return;
			config.build ??= {};
			config.build.rolldownOptions ??= {};
			const options = config.build.rolldownOptions;
			if (entry.serverInput) options.input = entry.serverInput;
			options.output ??= {};
			const { output } = options;
			for (const item of Array.isArray(output) ? output : [output]) {
				item.entryFileNames = "[name].mjs";
			}
		},
		options(options) {
			if (!isPrerenderBuild || this.environment.name !== serverEnvironmentName)
				return;
			let { input } = options;
			if (typeof input === "string") input = { index: input };
			if (Array.isArray(input)) {
				input = Object.fromEntries(input.map((id, i) => [`index_${i}`, id]));
			}
			options.input = { ...input, ...entry.prerenderInput };
		},
		resolveId: {
			filter: {
				id: new RegExp(`^(${ENTRYPOINT_VIRTUAL_MODULE}|${SINGLE_ENTRY})$`),
			},
			handler(id) {
				if (id === SINGLE_ENTRY) return `\0${id}`;
				if (prerenderOptions)
					return this.resolve(prerenderOptions.entrypoint.toString());
			},
		},
		load(id) {
			if (id === `\0${SINGLE_ENTRY}`) return entry.source;
		},
		// We can't use define for some reason
		transform: {
			order: "pre",
			filter: {
				code: {
					include: "import.meta.env.PRERENDER",
				},
			},
			handler(code) {
				if (this.environment.name === serverEnvironmentName) {
					return code.replaceAll(
						"import.meta.env.PRERENDER",
						JSON.stringify(
							this.environment.mode === "build" && isPrerenderBuild,
						),
					);
				}
			},
		},
		buildStart() {
			if (this.environment.mode !== "build") return;
			if (
				this.environment.name !== serverEnvironmentName &&
				this.environment.name !== VITE_ENVIRONMENT_NAMES.client
			)
				return;
			const { root, cacheDir, environments } =
				this.environment.getTopLevelConfig();
			cleanup ??= prerenderedPages(
				cacheDir,
				resolve(root, environments.client.build.outDir),
			).clear();
			return cleanup;
		},
		writeBundle({ dir }, bundle) {
			if (!dir || this.environment.name !== serverEnvironmentName) return;
			if (userOptions.output !== "static" && !prerenderOptions) return;
			const { cwd } = this.environment.config.build.rolldownOptions;
			const directory = resolve(cwd ?? ".", dir);
			const files = temporaryFiles.get(directory) ?? new Set<string>();
			temporaryFiles.set(directory, files);
			for (const file of Object.keys(bundle)) {
				if (userOptions.output === "static" || isPrerenderBuild)
					files.add(file);
				else files.delete(file);
			}
		},
		buildApp: {
			// Ensures environments are built by now
			order: "post",
			async handler(builder) {
				const serverEnvironment = builder.environments[serverEnvironmentName];
				const clientEnvironment =
					builder.environments[VITE_ENVIRONMENT_NAMES.client];
				if (!serverEnvironment || !clientEnvironment) {
					throw new Error("Missing environments");
				}

				const serverOutDir = resolve(
					serverEnvironment.config.root,
					serverEnvironment.config.build.outDir,
				);
				if (prerenderOptions) {
					const clientOutDir = resolve(
						clientEnvironment.config.root,
						clientEnvironment.config.build.outDir,
					);
					const pages = prerenderedPages(
						clientEnvironment.config.cacheDir,
						clientOutDir,
					);
					const mod = await importBuildEntry(serverOutDir, entry.name);
					// TODO: consider allow generators so that prerendering some routes
					// can discover more routes. or a context based API like ctx.enqueue(...urls)
					const paths = normalizePaths(
						await getStaticPaths(mod, entry.exportName),
					);

					serverEnvironment.logger.info(
						`\nprerendering (${paths.length} route${paths.length === 1 ? "" : "s"})...\n`,
					);
					const now = performance.now();

					const previewServer = await preview({
						root: serverEnvironment.config.root,
						configFile: serverEnvironment.config.configFile,
						preview: {
							port: 0,
							open: false,
						},
						logLevel: serverEnvironment.config.logLevel,
					});
					try {
						const localUrl = previewServer.resolvedUrls?.local.at(0);
						if (!localUrl) {
							throw new Error("Could not find url");
						}
						const baseUrl = new URL(localUrl);

						for (const path of paths) {
							const res = await localFetch({
								path,
								baseUrl,
								warn: serverEnvironment.logger.warn,
								fetch: globalThis.fetch,
								options: {
									headers: prerenderOptions.headers,
								},
							});

							if (!res.ok) {
								if (isRedirectResponse(res)) {
									serverEnvironment.logger.warn(
										`Max redirects reached for ${path}`,
									);
								}
								throw new Error(`Failed to fetch ${path}: ${res.statusText}`, {
									cause: res,
								});
							}

							const cleanPagePath = path.split(/[?#]/)[0];

							const filename = getRouteFilename({
								path: cleanPagePath,
								format: prerenderOptions.format ?? "file",
								htmlContentType: !!res.headers
									.get("content-type")
									?.includes("html"),
							});

							await pages.write(filename, await res.text());
						}
					} finally {
						await previewServer.close();
						await pages.save();
					}
					serverEnvironment.logger.info(
						styleText(
							"green",
							`\n✓ prerendered in ${getTimeStat(performance.now() - now)}${userOptions.output === "static" ? "" : "\n"}`,
						),
					);
				}

				if (userOptions.output === "hybrid" && prerenderOptions) {
					isPrerenderBuild = false;

					await builder.build(serverEnvironment);
				}
				for (const [directory, files] of temporaryFiles) {
					if (files.size) await removeTemporaryFiles(directory, files);
				}
				temporaryFiles.clear();

				await onBuildDone?.({
					output: userOptions.output,
					serverEnvironment,
					clientEnvironment,
				});
			},
		},
	};
}
