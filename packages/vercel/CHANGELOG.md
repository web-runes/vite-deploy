# @vite-deploy/vercel

## 0.3.0

### Minor Changes

- [#88](https://github.com/web-runes/vite-deploy/pull/88) [`4aceede`](https://github.com/web-runes/vite-deploy/commit/4aceede06db060c7bf35042993075a97cf1dd46b) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - **Breaking change:** `import.meta.env.PRERENDER` is now `false` during development on all adapters, even for static and hybrid builds with prerendering enabled. The flag is a boolean that's `true` only while Vite Deploy generates pages.
  
  To serve prerendered routes during development, check `import.meta.env.DEV || import.meta.env.PRERENDER` in your handler.

### Patch Changes

- Updated dependencies [[`4aceede`](https://github.com/web-runes/vite-deploy/commit/4aceede06db060c7bf35042993075a97cf1dd46b), [`4aceede`](https://github.com/web-runes/vite-deploy/commit/4aceede06db060c7bf35042993075a97cf1dd46b)]:
  - @vite-deploy/internal-helpers@0.3.0

## 0.2.3

### Patch Changes

- [#86](https://github.com/web-runes/vite-deploy/pull/86) [`3d11957`](https://github.com/web-runes/vite-deploy/commit/3d11957f171fab3657aceac458dd51c61af80397) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a server error when rendering Astro components in preview and production. Vite Deploy preserves the asset manifest that `@astrojs/vite-plugin-astro` writes during the build.
- Updated dependencies [[`3d11957`](https://github.com/web-runes/vite-deploy/commit/3d11957f171fab3657aceac458dd51c61af80397)]:
  - @vite-deploy/internal-helpers@0.2.3

## 0.2.2

### Patch Changes

- [#83](https://github.com/web-runes/vite-deploy/pull/83) [`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes cache rules for static assets when the client and server use different `build.assetsDir` values.

- [#83](https://github.com/web-runes/vite-deploy/pull/83) [`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes builds, prerendering, and preview when Vite uses absolute paths for the client or server output directory.
- Updated dependencies [[`40e1bd1`](https://github.com/web-runes/vite-deploy/commit/40e1bd114ed87995c28de82ea245a8e2b73d702f)]:
  - @vite-deploy/internal-helpers@0.2.2

## 0.2.1

### Patch Changes

- [#60](https://github.com/web-runes/vite-deploy/pull/60) [`3b24ba0`](https://github.com/web-runes/vite-deploy/commit/3b24ba099ae768c67b2b34e17a1bcf64aaf37fe4) Thanks [@renovate](https://github.com/apps/renovate)! - Updates dependencies
- Updated dependencies [[`3b24ba0`](https://github.com/web-runes/vite-deploy/commit/3b24ba099ae768c67b2b34e17a1bcf64aaf37fe4)]:
  - @vite-deploy/internal-helpers@0.2.1

## 0.2.0

### Minor Changes

- [#33](https://github.com/web-runes/vite-deploy/pull/33) [`cd7c21a`](https://github.com/web-runes/vite-deploy/commit/cd7c21a3b3e5c9c4723bfdf88c880122b95beaa8) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Adds automatic caching for static assets stored under `build.assetsDir`

### Patch Changes

- Updated dependencies [[`cd7c21a`](https://github.com/web-runes/vite-deploy/commit/cd7c21a3b3e5c9c4723bfdf88c880122b95beaa8)]:
  - @vite-deploy/internal-helpers@0.2.0

## 0.1.0

### Minor Changes

- [#31](https://github.com/web-runes/vite-deploy/pull/31) [`0ec2d47`](https://github.com/web-runes/vite-deploy/commit/0ec2d47b713720bcc42194cff75686f1b40082b2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Adds Vercel specific mock headers

## 0.0.5

### Patch Changes

- [#30](https://github.com/web-runes/vite-deploy/pull/30) [`fabc858`](https://github.com/web-runes/vite-deploy/commit/fabc85802e8db7a2e05185f37f71743fe46b4f68) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Updates how requests and responses are converted internally

## 0.0.4

### Patch Changes

- [#20](https://github.com/web-runes/vite-deploy/pull/20) [`18731fe`](https://github.com/web-runes/vite-deploy/commit/18731feaa6e52cf0789b1ecf5ef60d811641a080) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes the build output to properly deploy on Vercel

## 0.0.3

### Patch Changes

- [#15](https://github.com/web-runes/vite-deploy/pull/15) [`4bbb3c7`](https://github.com/web-runes/vite-deploy/commit/4bbb3c79fe1b615be9d96b117af732e81ab931f2) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Fixes a case where entrypoints would not be resolved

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
