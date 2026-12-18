import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import {
	exampleDir,
	runBuild,
	type ServerHandle,
	startServer,
} from "@vite-deploy/internal-helpers/test";
import { assertWorkerBundle, workerOutputDir } from "./output.ts";

const cwd = exampleDir("cloudflare-express");
const outputDir = workerOutputDir(cwd);

describe("cloudflare-express", () => {
	describe("dev", () => {
		let server: ServerHandle;
		before(async () => {
			server = await startServer({ cwd, mode: "dev" });
		});
		after(async () => server.stop());

		it("renders / via Express", async () => {
			const res = await fetch(`${server.url}/`);
			assert.equal(res.status, 200);
			assert.equal(res.headers.get("x-powered-by"), "Express");
			assert.match(res.headers.get("content-type") ?? "", /text\/html/);
			assert.match(await res.text(), /<div>foo<\/div>/);
		});

		it("renders a dynamic route via the Express splat", async () => {
			const res = await fetch(`${server.url}/anything`);
			assert.equal(res.status, 200);
			assert.match(await res.text(), /^Running \/anything in /);
		});
	});

	describe("build", () => {
		before(async () => runBuild(cwd));

		it("prerenders / to the Worker assets directory", () => {
			const indexPath = join(outputDir, "assets/index.html");
			assert.equal(readFileSync(indexPath, "utf8"), "<div>foo</div>");
		});

		it("emits a Worker for dynamic routes", () => {
			assertWorkerBundle(outputDir);
		});
	});

	describe("preview", () => {
		let server: ServerHandle;
		before(async () => {
			await runBuild(cwd);
			server = await startServer({ cwd, mode: "preview" });
		});
		after(async () => server.stop());

		it("serves prerendered /", async () => {
			const res = await fetch(`${server.url}/`);
			assert.equal(res.status, 200);
			assert.equal(res.headers.has("x-powered-by"), false);
			assert.match(await res.text(), /<div>foo<\/div>/);
		});

		it("serves a dynamic route via the Express splat", async () => {
			const res = await fetch(`${server.url}/anything`);
			assert.equal(res.status, 200);
			assert.equal(res.headers.get("x-powered-by"), "Express");
			assert.match(await res.text(), /^Running \/anything in /);
		});
	});
});
