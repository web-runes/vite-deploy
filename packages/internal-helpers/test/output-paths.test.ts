import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { it, type TestContext } from "node:test";
import {
	exampleDir,
	runBuild,
	startServer,
} from "@vite-deploy/internal-helpers/test";

async function buildExample(t: TestContext, name: string) {
	const example = exampleDir(name);
	const cwd = await mkdtemp(join(example, ".test-"));
	t.after(() => rm(cwd, { force: true, recursive: true }));
	for (const file of ["src", "public", "cloudflare.config.ts"]) {
		const source = join(example, file);
		if (existsSync(source)) {
			await cp(source, join(cwd, file), { recursive: true });
		}
	}
	await writeFile(
		join(cwd, "vite.config.ts"),
		`import { resolve } from "node:path";
		import example from "../vite.config.ts";

		export default {
			environments: { client: { build: { assetsDir: "client-assets" } } },
			plugins: [example.plugins, {
				name: "absolute-output",
				enforce: "post",
				configEnvironment(name, config) {
					if (config.build?.outDir) {
						config.build.outDir = resolve("build #1", config.build.outDir);
					}
				},
			}],
		};`,
	);
	await runBuild(cwd);
	return cwd;
}

for (const adapter of ["node", "netlify", "vercel", "cloudflare"]) {
	it(`${adapter} builds and previews hybrid routes with absolute output directories`, async (t) => {
		const cwd = await buildExample(t, `${adapter}-hybrid`);
		const output = join(cwd, "build #1");
		if (adapter === "netlify") {
			const config = await readFile(
				join(output, ".netlify/v1/config.json"),
				"utf8",
			);
			assert.equal(JSON.parse(config).headers[0].for, "/client-assets/*");
		} else if (adapter === "vercel") {
			const config = await readFile(
				join(output, ".vercel/output/config.json"),
				"utf8",
			);
			assert.equal(JSON.parse(config).routes[1].src, "^/client-assets/(.*)$");
		} else if (adapter === "cloudflare") {
			const headers = await readFile(
				join(cwd, ".cloudflare/output/v1/workers/default/assets/_headers"),
				"utf8",
			);
			assert.match(headers, /\/client-assets\/\*/);
		}

		const server = await startServer({ cwd, mode: "preview" });
		try {
			const home = await fetch(`${server.url}/`);
			assert.equal(await home.text(), "<div>foo</div>");
			const dynamic = await fetch(`${server.url}/anything`);
			assert.match(await dynamic.text(), /^Running \/anything in /);
		} finally {
			await server.stop();
		}
	});
}

it("removes the temporary Node server from an absolute output directory", async (t) => {
	const cwd = await buildExample(t, "node-static");
	assert.ok(existsSync(join(cwd, "build #1/dist/index.html")));
	assert.ok(!existsSync(join(cwd, "build #1/.server")));
});
