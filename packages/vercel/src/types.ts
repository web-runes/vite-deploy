import type {
	Entrypoint,
	PrerenderOptions,
	PublicHandlerOptions,
} from "@vite-deploy/internal-helpers";

/**
 * Options for the Vercel adapter.
 */
export type Options = PrerenderOptions &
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
 * The default export of a Vercel request handler module.
 */
export interface ExportedHandler {
	/**
	 * Returns a response for a Web API request.
	 */
	fetch: (request: Request) => Response | Promise<Response>;
}
