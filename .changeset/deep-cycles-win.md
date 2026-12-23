---

"@vite-deploy/cloudflare": minor
"@vite-deploy/netlify": minor
"@vite-deploy/internal-helpers": minor
---

**Breaking change:** The Cloudflare and Netlify adapters no longer register the official Vite plugin for you or accept a `config` option.

Install the plugin for your host and register it once before the adapter in `vite.config.ts`. Pass the contents of the adapter's `config` object directly to `cloudflare()` or `netlify()`, then remove `config` from the adapter.

- On Cloudflare, install `@cloudflare/vite-plugin@^2.1.1`. If you rename the entry Worker's Vite environment, set `serverEnvironment` on the adapter to the same name. For parallel prerenders, set `inspectorPort: 0` in `cloudflare()` to avoid port conflicts.
- On Netlify, install `@netlify/vite-plugin@^3.2.0` and call `netlify({ build: { enabled: true } })`. Keep `handlerEntrypoint` on the adapter. To use an Edge Function or Server, set the same `target` in the plugin's `build` options and on the adapter.
