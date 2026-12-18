# Vite Deploy

Vite Deploy builds your Vite 8 app for Cloudflare Workers, Netlify, Vercel, or your own server. You can write a `fetch` handler or use [Express, Hono, or TanStack Start](https://vite-deploy.web-runes.dev/integrate-with/).

[Run a starter locally](https://vite-deploy.web-runes.dev/quick-start/) or [choose an adapter](#choose-an-adapter) for an existing app.

## Choose an adapter

| Target             | Install and configure                                                               | Deploy                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare Workers | [`@vite-deploy/cloudflare`](https://vite-deploy.web-runes.dev/adapters/cloudflare/) | [Workers](https://vite-deploy.web-runes.dev/deploy/cloudflare-workers/)                                                                                                    |
| Netlify            | [`@vite-deploy/netlify`](https://vite-deploy.web-runes.dev/adapters/netlify/)       | [Netlify](https://vite-deploy.web-runes.dev/deploy/netlify/)                                                                                                               |
| Your own server    | [`@vite-deploy/node`](https://vite-deploy.web-runes.dev/adapters/node/)             | [Node.js](https://vite-deploy.web-runes.dev/deploy/node/), [Bun](https://vite-deploy.web-runes.dev/deploy/bun/), or [Deno](https://vite-deploy.web-runes.dev/deploy/deno/) |
| Vercel             | [`@vite-deploy/vercel`](https://vite-deploy.web-runes.dev/adapters/vercel/)         | [Vercel](https://vite-deploy.web-runes.dev/deploy/vercel/)                                                                                                                 |

Each adapter is a Vite plugin that supports [three output modes](https://vite-deploy.web-runes.dev/outputs/):

- `static`: Generate files to publish on a web server.
- `server`: Run your handler on each request.
- `hybrid`: [Prerender selected pages](https://vite-deploy.web-runes.dev/prerendering/) and handle other requests on the server.

## Work in this repository

We recommend Node.js 24.22 or a later 24.x release. Use the pnpm version in [package.json](./package.json).

From the repository root, build the packages and start the [Node.js example](./examples/node-server/):

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter @example/node-server dev
```

Open the local URL that Vite prints in the terminal. Check that `/` displays `foo` and `/anything` returns text that starts with `Running /anything in`.

To test the adapters, stop the server and run the test suite:

```sh
pnpm test
```

For more ways to work on the project, see the [contribution guide](./CONTRIBUTING.md), [other examples](./examples/), and [documentation setup instructions](./docs/README.md).

## License

Vite Deploy is a project by [Florian Lefebvre](https://github.com/florian-lefebvre) under the [MIT license](./LICENSE).
