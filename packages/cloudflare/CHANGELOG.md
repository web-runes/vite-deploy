# @vite-deploy/cloudflare

## 0.2.0

### Minor Changes

- [#83](https://github.com/web-runes/vite-deploy/pull/83) [`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - **BREAKING CHANGE:** The Cloudflare adapter uses Cloudflare Vite plugin v2. You must migrate from Wrangler to `cf` and move your Worker settings to `cloudflare.config.ts`. The adapter writes deployment files to `.cloudflare/output/`.
  
  To [migrate from Wrangler](https://developers.cloudflare.com/cf/wrangler/migrate/):
  
  1. Replace `wrangler` with `cf` and move your Worker settings to `cloudflare.config.ts`. Set `worker.entrypoint` to the previous `main` value.
  2. Keep `@vite-deploy/cloudflare` in `vite.config.ts`. Remove any `configPath` option and any duplicate registration of `@cloudflare/vite-plugin`.
  3. Replace `worker-configuration.d.ts` with `.cloudflare/types/index.d.ts` in `tsconfig.json`. Remove `wrangler types` from your scripts and run `vite build` before `tsc` to generate Worker types.
  4. Run `vite build` followed by `cf deploy --prebuilt` to deploy.

### Patch Changes

- [#83](https://github.com/web-runes/vite-deploy/pull/83) [`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes an inspector port conflict that could cause parallel Cloudflare builds to fail during prerendering.

- [#83](https://github.com/web-runes/vite-deploy/pull/83) [`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes cache rules for static assets when the client and server use different `build.assetsDir` values.
- Updated dependencies [[`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f)]:
  - @vite-deploy/internal-helpers@0.2.2

## 0.1.1

### Patch Changes

- [#60](https://github.com/web-runes/vite-deploy/pull/60) [`3b24ba0`](https://github.com/web-runes/vite-deploy/commit/3b24ba099ae768c67b2b34e17a1bcf64aaf37fe4) Thanks [@renovate](https://github.com/apps/renovate)! - Updates dependencies
- Updated dependencies [[`3b24ba0`](https://github.com/web-runes/vite-deploy/commit/3b24ba099ae768c67b2b34e17a1bcf64aaf37fe4)]:
  - @vite-deploy/internal-helpers@0.2.1

## 0.1.0

### Minor Changes

- [#33](https://github.com/web-runes/vite-deploy/pull/33) [`cd7c21a`](https://github.com/web-runes/vite-deploy/commit/cd7c21a3b3e5c9c4723bfdf88c880122b95beaa8) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Adds automatic caching for static assets stored under `build.assetsDir`

### Patch Changes

- Updated dependencies [[`cd7c21a`](https://github.com/web-runes/vite-deploy/commit/cd7c21a3b3e5c9c4723bfdf88c880122b95beaa8)]:
  - @vite-deploy/internal-helpers@0.2.0

## 0.0.3

### Patch Changes

- Updated dependencies [[`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2), [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2), [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2), [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2), [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2), [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2), [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2), [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2)]:
  - @vite-deploy/internal-helpers@0.1.0

## 0.0.2

### Patch Changes

- [`fed7bfc`](https://github.com/web-runes/vite-deploy/commit/fed7bfc9dbc59fd464312acf15e121ba3d03261a) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Test release

- Updated dependencies [[`fed7bfc`](https://github.com/web-runes/vite-deploy/commit/fed7bfc9dbc59fd464312acf15e121ba3d03261a)]:
  - @vite-deploy/internal-helpers@0.0.2

## 0.0.1

### Patch Changes

- [`d4fe4e8`](https://github.com/web-runes/vite-deploy/commit/d4fe4e85dcb849049479c82453d3db72eb8bb96d) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Initial release

- Updated dependencies [[`d4fe4e8`](https://github.com/web-runes/vite-deploy/commit/d4fe4e85dcb849049479c82453d3db72eb8bb96d)]:
  - @vite-deploy/internal-helpers@0.0.1
