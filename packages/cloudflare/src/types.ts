import type { PrerenderOptions } from "@vite-deploy/internal-helpers";

/**
 * Options for the Cloudflare Workers adapter.
 */
export type Options = PrerenderOptions & {
	/**
	 * The entry Worker's Vite environment. If you set `viteEnvironment.name`
	 * in `cloudflare()`, use the same value here.
	 *
	 * @default `"ssr"`
	 */
	serverEnvironment?: string;
};
