# @vite-deploy/internal-helpers

## 0.3.0

### Minor Changes

- [#88](https://github.com/web-runes/vite-deploy/pull/88) [`4aceede`](https://github.com/web-runes/vite-deploy/commit/4aceede06db060c7bf35042993075a97cf1dd46b) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - **Breaking change:** `import.meta.env.PRERENDER` is now `false` during development on all adapters, even for static and hybrid builds with prerendering enabled. The flag is a boolean that's `true` only while Vite Deploy generates pages.
  
  To serve prerendered routes during development, check `import.meta.env.DEV || import.meta.env.PRERENDER` in your handler.

- [#88](https://github.com/web-runes/vite-deploy/pull/88) [`4aceede`](https://github.com/web-runes/vite-deploy/commit/4aceede06db060c7bf35042993075a97cf1dd46b) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - **Breaking change:** The Cloudflare and Netlify adapters no longer register the official Vite plugin for you or accept a `config` option.
  
  Install the plugin for your host and register it once before the adapter in `vite.config.ts`. Pass the contents of the adapter's `config` object directly to `cloudflare()` or `netlify()`, then remove `config` from the adapter.
  
  - On Cloudflare, install `@cloudflare/vite-plugin@^2.1.1`. If you rename the entry Worker's Vite environment, set `serverEnvironment` on the adapter to the same name. For parallel prerenders, set `inspectorPort: 0` in `cloudflare()` to avoid port conflicts.
  - On Netlify, install `@netlify/vite-plugin@^3.2.0` and call `netlify({ build: { enabled: true } })`. Keep `handlerEntrypoint` on the adapter. To use an Edge Function or Server, set the same `target` in the plugin's `build` options and on the adapter.

## 0.2.3

### Patch Changes

- [#86](https://github.com/web-runes/vite-deploy/pull/86) [`3d11957`](https://github.com/web-runes/vite-deploy/commit/3d11957f171fab3657aceac458dd51c61af80397) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a server error when rendering Astro components in preview and production. Vite Deploy preserves the asset manifest that `@astrojs/vite-plugin-astro` writes during the build.

## 0.2.2

### Patch Changes

- [#83](https://github.com/web-runes/vite-deploy/pull/83) [`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes builds, prerendering, and preview when Vite uses absolute paths for the client or server output directory.

## 0.2.1

### Patch Changes

- [#60](https://github.com/web-runes/vite-deploy/pull/60) [`3b24ba0`](https://github.com/web-runes/vite-deploy/commit/3b24ba099ae768c67b2b34e17a1bcf64aaf37fe4) Thanks [@renovate](https://github.com/apps/renovate)! - Updates dependencies

## 0.2.0

### Minor Changes

- [#33](https://github.com/web-runes/vite-deploy/pull/33) [`cd7c21a`](https://github.com/web-runes/vite-deploy/commit/cd7c21a3b3e5c9c4723bfdf88c880122b95beaa8) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - `onBuildDone()` on `createPrerenderPlugin` now accepts a client environment:

  ```js
  createPrerenderPlugin({
    onBuildDone({ clientEnvironment }) {},
  });
  ```

## 0.1.1

### Patch Changes

- [#24](https://github.com/web-runes/vite-deploy/pull/24) [`d920946`](https://github.com/web-runes/vite-deploy/commit/d92094603f49d343704451cad09b19fbf3e12f88) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Improves build speed by skipping a useless build with `output: "hybrid"` when `prerender` is not provided

## 0.1.0

### Minor Changes

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Exports new test related helpers from `@vite-deploy/internal-helpers/test`

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - `onBuildDone()` on `createPrerenderPlugin` is no longer passed a client environment

### Patch Changes

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a case where `vite preview` would fail when using `output: "static"`

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a case where logs would not respect Vite's `logLevel` option

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a case where prerender temporary artifacts would not be cleaned with `output: "hybrid"`

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a case where prerendering would fail if the Vite project was built programmatically from another directory

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a case where dev and preview handlers conflicted with other Vite plugins. Vite Deploy now takes priority

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a case where entrypoints would not be resolved

## 0.0.2

### Patch Changes

- [`fed7bfc`](https://github.com/web-runes/vite-deploy/commit/fed7bfc9dbc59fd464312acf15e121ba3d03261a) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Test release

## 0.0.1

### Patch Changes

- [`d4fe4e8`](https://github.com/web-runes/vite-deploy/commit/d4fe4e85dcb849049479c82453d3db72eb8bb96d) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Initial release
