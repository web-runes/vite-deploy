---

"@vite-deploy/cloudflare": major

---

Updates the Cloudflare adapter to use Cloudflare Vite plugin v2. The adapter reads `cloudflare.config.ts` and writes deployment files to `.cloudflare/output/`.

To [migrate from Wrangler](https://developers.cloudflare.com/cf/wrangler/migrate/):

1. Replace `wrangler` with `cf` and move your Worker settings to `cloudflare.config.ts`. Set `worker.entrypoint` to the previous `main` value.
2. Keep `@vite-deploy/cloudflare` in `vite.config.ts`. Remove any `configPath` option and any duplicate registration of `@cloudflare/vite-plugin`.
3. Replace `worker-configuration.d.ts` with `.cloudflare/types/index.d.ts` in `tsconfig.json`. Remove `wrangler types` from your scripts and run `vite build` before `tsc` to generate Worker types.
4. Run `vite build` followed by `cf deploy --prebuilt` to deploy.
