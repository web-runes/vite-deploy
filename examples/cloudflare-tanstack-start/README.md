# TanStack Start on Cloudflare Workers

This TanStack Start app uses [`@vite-deploy/cloudflare`](https://vite-deploy.web-runes.dev/adapters/cloudflare/) to [prerender the home page](https://vite-deploy.web-runes.dev/outputs/#hybrid). When you open `/posts`, the Worker fetches posts from JSONPlaceholder. This route requires network access.

## Run the example

If you already have the Vite Deploy repository, [build the workspace packages](https://github.com/web-runes/vite-deploy#work-in-this-repository). Then start the example from the repository root:

```sh
pnpm --filter @example/cloudflare-tanstack-start dev
```

To run the example on its own, use Node.js 24.22 or a later 24.x release and pnpm. Download the app to `my-app` and start the development server:

```sh
npx giget@latest gh:web-runes/vite-deploy/examples/cloudflare-tanstack-start my-app
cd my-app
pnpm install
pnpm dev
```

Open the local URL that Vite displays. Check that `/` shows the welcome page and `/posts` lists the posts.

## Build and preview

Stop the development server. In the example directory, build the app and start the preview server:

```sh
pnpm build
pnpm preview
```

Open `/` at the preview URL, then follow the **Posts** link. Refresh `/posts` to check that the Worker can load the page directly.

## Configure the Worker

To prerender more pages, add their paths to [src/prerender.ts](./src/prerender.ts). To change the output mode, edit [vite.config.ts](./vite.config.ts).

Before you [deploy to Cloudflare Workers](https://vite-deploy.web-runes.dev/deploy/cloudflare-workers/), replace `example-cloudflare` with your Worker's name in [cloudflare.config.ts](./cloudflare.config.ts). Keep the [TanStack Start handler and compatibility settings](https://vite-deploy.web-runes.dev/integrate-with/tanstack-start/#cloudflare-workers) and rebuild the app.
