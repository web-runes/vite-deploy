# `@vite-deploy/internal-helpers`

The Vite Deploy adapters use this package to build apps, handle requests, and prerender pages. Its internal API can change in any release. If you're building an app, [install the adapter for your host](https://vite-deploy.web-runes.dev/adapters/).

## Work on the helpers

The package provides three exports:

- `@vite-deploy/internal-helpers` provides Vite plugins, environment names, and shared option types.
- `@vite-deploy/internal-helpers/test` provides functions to build examples and start development and preview servers.
- `@vite-deploy/internal-helpers/types` declares `import.meta.env.PRERENDER`.

The output path tests use all four adapters. [Build the workspace packages](https://github.com/web-runes/vite-deploy#work-in-this-repository), then run the tests from the repository root:

```sh
pnpm --filter @vite-deploy/internal-helpers test
```

## License

Vite Deploy is a project by [Florian Lefebvre](https://github.com/florian-lefebvre) under the [MIT license](https://github.com/web-runes/vite-deploy/blob/main/LICENSE).
