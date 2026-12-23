import type { RequestListener } from "node:http";
import type {
	HybridOptions as _HybridOptions,
	ServerOptions as _ServerOptions,
	Entrypoint,
	PublicHandlerOptions,
	StaticOptions,
} from "@vite-deploy/internal-helpers";

interface SharedServerOptions {
	/**
	 * The module that starts your production server and serves static files.
	 * Required for server and hybrid builds. You can specify the module with:
	 *
	 * - Paths relative to Vite's root: `./src/server.ts`.
	 * - Absolute paths: `/foo/server.ts`.
	 * - Package specifiers: `@my-pkg/server`.
	 * - URLs: `new URL("./src/server.ts", import.meta.url)`.
	 */
	serverEntrypoint: Entrypoint;
}

interface ServerOptions extends _ServerOptions, SharedServerOptions {}
interface HybridOptions extends _HybridOptions, SharedServerOptions {}

/**
 * Options for the Node.js adapter.
 */
export type Options = (ServerOptions | StaticOptions | HybridOptions) &
	PublicHandlerOptions & {
		/**
		 * The request handler module. Its default export must implement
		 * {@link ExportedHandler}. You can specify the module with:
		 *
		 * - Paths relative to Vite's root: `./src/handler.ts`.
		 * - Absolute paths: `/foo/handler.ts`.
		 * - Package specifiers: `@my-pkg/handler`.
		 * - URLs: `new URL("./src/handler.ts", import.meta.url)`.
		 */
		handlerEntrypoint: Entrypoint;
	};

/**
 * The default export of a Node.js request handler module.
 * Provide a `fetch` method or a Node.js request listener.
 */
export type ExportedHandler =
	| {
			/**
			 * Returns a response for a Web API request.
			 */
			fetch: (request: Request) => Response | Promise<Response>;
	  }
	| {
			/**
			 * Handles a Node.js HTTP request and writes to the response.
			 */
			handler: RequestListener;
	  };
