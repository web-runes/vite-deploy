---

"@vite-deploy/cloudflare": patch
"@vite-deploy/netlify": patch
"@vite-deploy/vercel": patch

---

Fixes cache rules for static assets when the client and server use different `build.assetsDir` values.
