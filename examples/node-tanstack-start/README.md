# TanStack Start on Node.js

This TanStack Start app uses [`@vite-deploy/node`](https://vite-deploy.web-runes.dev/adapters/node/) to [prerender the home page](https://vite-deploy.web-runes.dev/outputs/#hybrid). When you open `/posts`, the Node.js server fetches posts from JSONPlaceholder. This route requires network access.

## Run the example

If you already have the Vite Deploy repository, [build the workspace packages](https://github.com/web-runes/vite-deploy#work-in-this-repository). Then start the example from the repository root:

```sh
pnpm --filter @example/node-tanstack-start dev
```

To run the example on its own, use Node.js 24.22 or a later 24.x release and pnpm. Download the app to `my-app` and start the development server:

```sh
npx giget@latest gh:web-runes/vite-deploy/examples/node-tanstack-start my-app
cd my-app
pnpm install
pnpm dev
```

Open the local URL that Vite displays. Check that `/` shows the welcome page and `/posts` lists the posts.

## Build and run the production server

Stop the development server. In [vite.config.ts](./vite.config.ts), copy the `build-client-first` plugin from the [Node.js configuration](https://vite-deploy.web-runes.dev/integrate-with/tanstack-start/#nodejs) into the `plugins` array after `node()`. Keep the example's hybrid output settings so the build prerenders the home page.

In the example directory, build the app and start the production server:

```sh
pnpm build
node dist/server/index.mjs
```

Open `http://localhost:3000/`, then follow the **Posts** link. Refresh `/posts` to check that the [production server](./src/server.ts) can load the page directly.

To test the handler through Vite, stop the production server and start the preview server:

```sh
pnpm preview
```

## Configure the deployment

To prerender more pages, add their paths to [src/prerender.ts](./src/prerender.ts).

If you build locally, copy the entire `dist/` directory to your host when you [deploy the Node.js server](https://vite-deploy.web-runes.dev/deploy/node/).
