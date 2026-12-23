---

"@vite-deploy/internal-helpers": minor
"@vite-deploy/netlify": minor
"@vite-deploy/cloudflare": minor
"@vite-deploy/node": minor
"@vite-deploy/vercel": minor

---

**Breaking change:** `import.meta.env.PRERENDER` is now `false` during development on all adapters, even for static and hybrid builds with prerendering enabled. The flag is a boolean that's `true` only while Vite Deploy generates pages.

To serve prerendered routes during development, check `import.meta.env.DEV || import.meta.env.PRERENDER` in your handler.
