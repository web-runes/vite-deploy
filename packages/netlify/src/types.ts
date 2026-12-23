import type { Context } from "@netlify/functions";
import type { BuildTarget } from "@netlify/vite-plugin";
import type {
	Entrypoint,
	PrerenderOptions,
	PublicHandlerOptions,
} from "@vite-deploy/internal-helpers";

/**
 * Options for the Netlify adapter.
 */
export type Options = PrerenderOptions &
	PublicHandlerOptions & {
		/**
		 * The Netlify runtime that determines which arguments `fetch` receives.
		 * Use the same value as `build.target` in `netlify()`.
		 *
		 * @default `"function"`
		 */
		target?: BuildTarget;

		/**
		 * The request handler module. Required for all output modes, including
		 * static builds. Its default export must implement {@link ExportedHandler}.
		 * You can specify the module with:
		 *
		 * - Paths relative to Vite's root: `./src/handler.ts`.
		 * - Absolute paths: `/foo/handler.ts`.
		 * - Package specifiers: `@my-pkg/handler`.
		 * - URLs: `new URL("./src/handler.ts", import.meta.url)`.
		 */
		handlerEntrypoint: Entrypoint;
	};

/**
 * The default export of a Netlify request handler module.
 * Match the type argument to the adapter's `target`, for example `ExportedHandler<"edge">`.
 */
export interface ExportedHandler<T extends BuildTarget = "function"> {
	/**
	 * Handles a request and returns a response. Functions and Servers receive
	 * the request context as the second argument. Edge Functions receive only
	 * the request and can access the context through `Netlify.context`.
	 */
	fetch: (
		request: Request,
		...args: T extends "edge" ? [] : [context: Context]
	) => Response | Promise<Response>;
}
