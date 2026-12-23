/**
 * How the build maps prerendered HTML routes to filenames.
 */
export type Format = "file" | "directory";

/**
 * Build options for apps that handle requests without prerendering pages.
 */
export interface ServerOptions {
	/**
	 * Run the handler on request.
	 */
	output: "server";
}

interface _PrerenderOptions {
	/**
	 * The module that lists the paths to prerender. Its default export must
	 * implement {@link PrerenderEntrypoint}. You can specify the module with:
	 *
	 * - Paths relative to Vite's root: `./src/prerender.ts`.
	 * - Absolute paths: `/foo/prerender.ts`.
	 * - Package specifiers: `@my-pkg/prerender`.
	 * - URLs: `new URL("./src/prerender.ts", import.meta.url)`.
	 */
	entrypoint: Entrypoint;

	/**
	 * Headers to send with each request during prerendering, such as `Accept-Language`.
	 */
	headers?: Headers;

	/**
	 * How to save prerendered HTML pages:
	 *
	 * - `"file"` saves `/about` as `about.html`.
	 * - `"directory"` saves `/about` as `about/index.html`.
	 *
	 * Both formats save `/` as `index.html` and `/about/` as `about/index.html`.
	 *
	 * @default `"file"`
	 */
	format?: Format;
}

/**
 * Build options for sites that serve only static files.
 */
export interface StaticOptions {
	/**
	 * Publish static files without a production request handler.
	 */
	output: "static";

	/**
	 * Generate files from the request handler at build time.
	 * Omit this option to skip page generation.
	 */
	prerender?: _PrerenderOptions;
}

/**
 * Build options for apps that serve static files and handle requests on the server.
 */
export interface HybridOptions {
	/**
	 * Serve prerendered pages as files and handle other routes on request.
	 */
	output: "hybrid";

	/**
	 * Generate files for selected routes at build time.
	 * Omit this option to skip page generation.
	 */
	prerender?: _PrerenderOptions;
}

/**
 * The output mode and prerendering settings shared by all adapters.
 */
export type PrerenderOptions = ServerOptions | StaticOptions | HybridOptions;

/**
 * The default export of the module specified by `prerender.entrypoint`.
 */
export interface PrerenderEntrypoint {
	/**
	 * Returns the paths to request at build time, such as `["/", "/about"]`.
	 * Use an async function to fetch paths from an external source.
	 */
	getStaticPaths: () => Array<string> | Promise<Array<string>>;
}

/**
 * A path relative to the Vite project root, an absolute path, a package
 * specifier, or a file URL that identifies a module.
 */
export type Entrypoint = string | URL;

/**
 * Options for adapters that log requests through Vite's local server.
 */
export interface PublicHandlerOptions {
	/**
	 * Set to `"silent"` to disable request logs during development, preview,
	 * and prerendering.
	 *
	 * @default Vite's `logLevel`
	 */
	requestLoggingLevel?: "silent" | "info";
}
