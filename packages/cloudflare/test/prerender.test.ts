import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { it } from "node:test";
import { exampleDir, runBuild } from "@vite-deploy/internal-helpers/test";
import { workerOutputDir } from "./output.ts";

it("prerenders independent Cloudflare builds in parallel", async () => {
	await Promise.all(
		["cloudflare-hono", "cloudflare-hybrid"].map(async (name) => {
			const cwd = exampleDir(name);
			await runBuild(cwd);
			const indexPath = join(workerOutputDir(cwd), "assets/index.html");
			assert.equal(await readFile(indexPath, "utf8"), "<div>foo</div>");
		}),
	);
});
