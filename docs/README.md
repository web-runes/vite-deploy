# Vite Deploy documentation

The [Vite Deploy documentation](https://vite-deploy.web-runes.dev/) uses Astro and Starlight. Edit the `.mdx` files in [src/content/docs](./src/content/docs/). Each file defines a route. For example, `deploy/node.mdx` serves `/deploy/node/`.

## Run the site locally

Use the [repository's Node.js and pnpm versions](../README.md#work-in-this-repository). The build needs network access to fetch package versions and fonts.

From the repository root, install the dependencies and start the development server:

```sh
pnpm install --frozen-lockfile
pnpm --filter docs dev
```

Open the local URL that Astro displays. When you save a page, Astro updates the preview.

## Add a page

1. Create an `.mdx` file in `docs/src/content/docs/`. Set `title` and `description` in the frontmatter. Each section index displays the description next to the link to the page.
2. For a top-level page, add its slug to the sidebar in [astro.config.mjs](./astro.config.mjs). Starlight adds pages in `adapters/`, `deploy/`, and `integrate-with/` automatically.
3. Link to the page from related guides. Include a trailing slash in the path, even when you link to a heading. For example, use `/adapters/node/#serverentrypoint`.

## Check your changes

Stop the development server. From the repository root, build the site and preview the result:

```sh
pnpm --filter docs build
pnpm --filter docs preview
```

The build checks internal links and writes the site to `docs/dist/`. Open the pages you edited at the preview URL. Check links from package READMEs separately.

## Test a guide with a local example

Build the workspace packages before you run an example. To test the Node.js starter, run these commands from the repository root:

```sh
pnpm build
pnpm --filter @example/node-server dev
```

Check that `/` displays `foo` and `/anything` returns text that starts with `Running /anything in`. To test the adapters, stop the server and [run the test suite](../README.md#work-in-this-repository).
