import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import {
	exampleDir,
	runBuild,
	type ServerHandle,
	startServer,
} from "@vite-deploy/internal-helpers/test";
import { workerOutputDir } from "./output.ts";

const cwd = exampleDir("cloudflare-static");
const outputDir = workerOutputDir(cwd);

describe("cloudflare-static", () => {
	describe("dev", () => {
		let server: ServerHandle;
		before(async () => {
			server = await startServer({ cwd, mode: "dev" });
		});
		after(async () => server.stop());

		it("renders / from worker", async () => {
			const res = await fetch(`${server.url}/`);
			assert.equal(res.status, 200);
			assert.match(res.headers.get("content-type") ?? "", /text\/html/);
			assert.match(await res.text(), /<div>foo<\/div>/);
		});

		it("returns 404 for unknown route", async () => {
			const res = await fetch(`${server.url}/missing`);
			assert.equal(res.status, 404);
			void res.body?.cancel();
		});
	});

	describe("build", () => {
		before(async () => runBuild(cwd));

		it("prerenders / to client output", () => {
			const indexPath = join(outputDir, "assets/index.html");
			assert.ok(existsSync(indexPath));
			assert.match(readFileSync(indexPath, "utf8"), /<div>foo<\/div>/);
		});

		it("emits an assets-only Worker without a bundle", () => {
			const configPath = join(outputDir, "worker.config.json");
			const config = JSON.parse(readFileSync(configPath, "utf8"));
			assert.equal(config.manifest, undefined);
			assert.ok(!existsSync(join(outputDir, "bundle")));
		});
	});

	describe("preview", () => {
		let server: ServerHandle;
		before(async () => {
			await runBuild(cwd);
			server = await startServer({
				cwd,
				mode: "preview",
			});
		});
		after(async () => server.stop());

		it("serves prerendered /", async () => {
			const res = await fetch(`${server.url}/`);
			assert.equal(res.status, 200);
			assert.match(await res.text(), /<div>foo<\/div>/);
		});

		it("returns 404 for unknown route", async () => {
			const res = await fetch(`${server.url}/missing`);
			assert.equal(res.status, 404);
			void res.body?.cancel();
		});
	});
});
