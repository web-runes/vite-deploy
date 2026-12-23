import { AsyncLocalStorage } from "node:async_hooks";
import type { Context } from "@netlify/functions";
import type { BuildTarget } from "@netlify/vite-plugin";
import {
	createBuildPlugin,
	createHandlerPlugin,
	createPrerenderPlugin,
	VITE_ENVIRONMENT_NAMES,
	validatePlugin,
} from "@vite-deploy/internal-helpers";
import { parseCookie, parseSetCookie, serializeCookie } from "cookie-es";
import { NodeRequest, sendNodeResponse } from "srvx/node";
import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import packageJson from "../package.json" with { type: "json" };
import { addCacheRule, clearEntries, finalizeEntry } from "./deployment.js";
import type { ExportedHandler, Options } from "./types.js";

const PACKAGE_NAME = packageJson.name;
const MAIN_INPUT = "index";
const HANDLER_ENTRYPOINT_VIRTUAL_MODULE = `virtual:${PACKAGE_NAME}/handler-entrypoint`;
const requestContext = new AsyncLocalStorage<Context>();
const buildPlugin = ({ name }: Plugin) => name === "vite-plugin-netlify:build";

function installContext({ httpServer }: ViteDevServer | PreviewServer) {
	const netlify = globalThis.Netlify;
	const original = Object.getOwnPropertyDescriptor(netlify, "context");
	Object.defineProperty(netlify, "context", {
		configurable: true,
		enumerable: true,
		get: () =>
			requestContext.getStore() ?? original?.get?.call(netlify) ?? null,
	});
	httpServer?.once("close", () => {
		if (original) Object.defineProperty(netlify, "context", original);
	});
}

function validateMod(mod: Record<string, any>) {
	if (typeof mod.default?.fetch !== "function") {
		throw new Error("Handler entrypoint returns an invalid shape");
	}
	return mod as {
		default: ExportedHandler<BuildTarget>;
	};
}

function configPlugin(
	options: Pick<Options, "handlerEntrypoint" | "output">,
): Plugin {
	return {
		name: `${PACKAGE_NAME}:config`,
		sharedDuringBuild: true,
		configureServer: installContext,
		configurePreviewServer: installContext,
		applyToEnvironment(environment) {
			return environment.name === VITE_ENVIRONMENT_NAMES.server;
		},
		config() {
			return {
				environments: {
					[VITE_ENVIRONMENT_NAMES.server]: {},
				},
			};
		},
		configResolved(config) {
			validatePlugin(config, "netlify");
			if (config.environments.ssr?.consumer !== "server") {
				throw new Error(
					'Set environments.ssr.consumer to "server" for @netlify/vite-plugin.',
				);
			}
			if (typeof config.environments.ssr.build.ssr === "string") {
				throw new Error(
					"Remove the entry path from build.ssr or environments.ssr.build.ssr. Set handlerEntrypoint in @vite-deploy/netlify instead.",
				);
			}
			if (
				config.command === "build" &&
				options.output !== "static" &&
				!config.plugins.some(buildPlugin)
			) {
				throw new Error(
					`Set build.enabled to true in @netlify/vite-plugin for ${options.output} output.`,
				);
			}
		},
		buildApp: {
			order: "pre",
			async handler(builder) {
				await clearEntries(builder.config.root);
			},
		},
		configEnvironment(name) {
			if (name === VITE_ENVIRONMENT_NAMES.client) {
				return {
					build: {
						outDir: "dist",
					},
				};
			}
			if (name === VITE_ENVIRONMENT_NAMES.server) {
				return {
					build: {
						outDir: ".netlify/vite-deploy/server",
						copyPublicDir: false,
					},
				};
			}
		},
		resolveId: {
			filter: {
				id: new RegExp(`^${HANDLER_ENTRYPOINT_VIRTUAL_MODULE}$`),
			},
			handler() {
				return this.resolve(options.handlerEntrypoint.toString());
			},
		},
	};
}

export function netlify({
	target = "function",
	handlerEntrypoint,
	requestLoggingLevel,
	...userOptions
}: Options): Array<Plugin> {
	if ("config" in userOptions) {
		throw new Error("Move config to netlify() from @netlify/vite-plugin.");
	}
	if (!handlerEntrypoint) {
		throw new Error(
			"Set handlerEntrypoint in @vite-deploy/netlify for every output mode.",
		);
	}
	return [
		configPlugin({ handlerEntrypoint, output: userOptions.output }),
		createBuildPlugin({ clientFirst: true }),
		createHandlerPlugin({
			requestLoggingLevel,
			devEntry: HANDLER_ENTRYPOINT_VIRTUAL_MODULE,
			previewEntry: MAIN_INPUT,
			onRequest: async ({ req, res, mod: unsafeMod }) => {
				const mod = validateMod(unsafeMod);

				let request: Request | undefined;

				try {
					const currentRequest = new NodeRequest({ req, res });
					request = currentRequest;

					const context: Context = {
						get url() {
							return new URL(currentRequest.url);
						},
						// The dev server is a long running process, so promises will run even with a noop
						waitUntil: () => {},
						account: {
							id: "mock-netlify-account-id",
						},
						deploy: {
							context: "dev",
							id:
								typeof req.headers["x-nf-deploy-id"] === "string"
									? req.headers["x-nf-deploy-id"]
									: "mock-netlify-deploy-id",
							published: false,
						},
						site: {
							id: "mock-netlify-site-id",
							name: "mock-netlify-site.netlify.app",
							url: new URL(request.url).origin,
						},
						geo: {
							city: "Mock City",
							country: { code: "mock", name: "Mock Country" },
							subdivision: { code: "SD", name: "Mock Subdivision" },
							timezone: "UTC",
							longitude: 0,
							latitude: 0,
						},
						ip:
							typeof req.headers["x-nf-client-connection-ip"] === "string"
								? req.headers["x-nf-client-connection-ip"]
								: (req.socket.remoteAddress ?? "127.0.0.1"),
						server: {
							region: "local-dev",
						},
						requestId:
							typeof req.headers["x-nf-request-id"] === "string"
								? req.headers["x-nf-request-id"]
								: "mock-netlify-request-id",
						cookies: {
							get: (key) => parseCookie(req.headers.cookie ?? "")[key] ?? "",
							// @ts-expect-error types are weird
							set: (...args) => {
								const cookie =
									typeof args[0] === "string"
										? {
												name: args[0],
												value: args[1] as string,
											}
										: args[0];
								req.headers["set-cookie"] ??= [];
								let index = 0;
								for (let i = 0; i < req.headers["set-cookie"].length; i++) {
									const raw = req.headers["set-cookie"][i];
									const parsed = parseSetCookie(raw);
									if (parsed?.name === cookie.name) {
										index = i;
										break;
									}
								}
								req.headers["set-cookie"][index] = [
									serializeCookie({
										name: cookie.name,
										value: cookie.value,
										domain: cookie.domain,
										expires:
											typeof cookie.expires === "number"
												? new Date(cookie.expires)
												: cookie.expires,
										httpOnly: cookie.httpOnly,
										maxAge: cookie.maxAge,
										path: cookie.path,
										sameSite: cookie.sameSite?.toLowerCase() as any,
									}),
									...(cookie.unparsed ?? []),
								].join("; ");
							},
							delete: (input) => {
								const options =
									typeof input === "string" ? { name: input } : input;

								req.headers["set-cookie"] ??= [];
								req.headers["set-cookie"].push(
									serializeCookie({
										name: options.name,
										value: "deleted",
										domain: options.domain,
										path: options.path,
										expires: new Date(0),
									}),
								);
							},
						},
						json: (input) => Response.json(input),
						log: console.info,
						next() {
							throw new Error("`context.next` is not implemented");
						},
						// https://docs.netlify.com/build/functions/api/#params
						// We do not use named parameters so it's safe to default to
						// an empty object
						params: {},
						// https://answers.netlify.com/t/new-syntax-for-rewrites-in-edge-functions/88257
						rewrite() {
							throw new Error(
								"`context.rewrite` is deprecated by Netlify, and not implemented.",
							);
						},
					};
					await requestContext.run(context, async () => {
						const response =
							target === "edge"
								? await mod.default.fetch(currentRequest)
								: await mod.default.fetch(currentRequest, context);
						await sendNodeResponse(res, response);
					});

					return { type: "success" };
				} catch (error) {
					return request?.signal.aborted
						? { type: "error", aborted: true }
						: { type: "error", aborted: false, error };
				}
			},
		}),
		createPrerenderPlugin({
			userOptions,
			singleEntry: { name: MAIN_INPUT, id: HANDLER_ENTRYPOINT_VIRTUAL_MODULE },
			onBuildDone: async ({ output, serverEnvironment, clientEnvironment }) => {
				const { root, plugins } = serverEnvironment.config;
				if (output !== "static" || plugins.some(buildPlugin)) {
					await finalizeEntry(root, target, output === "static");
				}
				if (output === "static") return;
				await addCacheRule(root, clientEnvironment.config.build.assetsDir);
			},
		}),
	];
}
