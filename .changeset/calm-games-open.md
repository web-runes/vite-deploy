---

"@vite-deploy/internal-helpers": patch
"@vite-deploy/netlify": patch
"@vite-deploy/node": patch
"@vite-deploy/vercel": patch

---

Fixes a server error when rendering Astro components in preview and production. Vite Deploy preserves the asset manifest that `@astrojs/vite-plugin-astro` writes during the build.
