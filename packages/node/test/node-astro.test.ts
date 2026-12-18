import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { before, describe, it } from "node:test";
import {
	exampleDir,
	runBuild,
	startServer,
} from "@vite-deploy/internal-helpers/test";

const cwd = exampleDir("node-astro");

describe("node-astro", () => {
	it("renders an Astro page with the platform prop in dev", async (t) => {
		const server = await startServer({ cwd, mode: "dev" });
		t.after(server.stop);

		const res = await fetch(`${server.url}/`);
		assert.equal(res.status, 200);
		assert.match(res.headers.get("content-type") ?? "", /text\/html/);
		const html = await res.text();
		assert.match(html, /Hello, Astro!<\/h1>/);
		assert.match(html, /Node\.js/);
	});

	describe("build", () => {
		before(async () => runBuild(cwd));

		it("emits the Node.js server and handler", () => {
			assert.ok(existsSync(join(cwd, "dist/server/index.mjs")));
			assert.ok(existsSync(join(cwd, "dist/server/handler.mjs")));
		});

		it("renders a personalized greeting and serves scoped CSS in preview", async (t) => {
			const server = await startServer({ cwd, mode: "preview" });
			t.after(server.stop);

			const res = await fetch(`${server.url}/?name=Ada`);
			assert.equal(res.status, 200);
			const html = await res.text();
			assert.match(html, /Hello, Ada!<\/h1>/);
			const href = html.match(/href="([^"]+\.css)"/)?.[1];
			assert.ok(href);
			const css = await fetch(new URL(href, server.url));
			assert.equal(css.status, 200);
			assert.match(css.headers.get("content-type") ?? "", /text\/css/);
			assert.match(await css.text(), /h1\[data-astro-/);
		});
	});
});
