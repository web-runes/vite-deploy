# TanStack Start on Netlify

This TanStack Start app uses [`@vite-deploy/netlify`](https://vite-deploy.web-runes.dev/adapters/netlify/) to [prerender the home page](https://vite-deploy.web-runes.dev/outputs/#hybrid). When you open `/posts`, a Netlify Function fetches posts from JSONPlaceholder. This route requires network access.

## Run the example

If you already have the Vite Deploy repository, [build the workspace packages](https://github.com/web-runes/vite-deploy#work-in-this-repository). Then start the example from the repository root:

```sh
pnpm --filter @example/netlify-tanstack-start dev
```

To run the example on its own, use Node.js 24.22 or a later 24.x release and pnpm. Download the app to `my-app` and start the development server:

```sh
npx giget@latest gh:web-runes/vite-deploy/examples/netlify-tanstack-start my-app
cd my-app
pnpm install
pnpm dev
```

Open the local URL that Vite displays. Check that `/` shows the welcome page and `/posts` lists the posts.

## Build and preview

Stop the development server. In [vite.config.ts](./vite.config.ts), copy the `build-client-first` plugin from the [Netlify configuration](https://vite-deploy.web-runes.dev/integrate-with/tanstack-start/#netlify-and-vercel) into the `plugins` array after `netlify()`. Keep the example's hybrid output settings so the build prerenders the home page.

In the example directory, build the app and start the preview server:

```sh
pnpm build
pnpm preview
```

Open `/` at the preview URL, then follow the **Posts** link. Refresh `/posts` to check that the server can load the page directly.

## Configure the deployment

To prerender more pages, add their paths to [src/prerender.ts](./src/prerender.ts).

When you [deploy to Netlify](https://vite-deploy.web-runes.dev/deploy/netlify/), set the build command to `pnpm build` and the publish directory to `dist`.
