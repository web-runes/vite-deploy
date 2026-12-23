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

async function copyExample(t: TestContext, name: string) {
	const example = exampleDir(name);
	const cwd = await mkdtemp(join(example, ".test-"));
	t.after(() => rm(cwd, { force: true, recursive: true }));
	for (const file of ["src", "public", "cloudflare.config.ts"]) {
		const source = join(example, file);
		if (existsSync(source)) {
			await cp(source, join(cwd, file), { recursive: true });
		}
	}
	return cwd;
}

async function buildExample(t: TestContext, name: string) {
	const cwd = await copyExample(t, name);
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

const adapters = ["node", "netlify", "vercel", "cloudflare"];

for (const adapter of adapters) {
	for (const output of ["static", "hybrid"]) {
		it(`${adapter} sets PRERENDER to false for ${output} routes in development`, async (t) => {
			const cwd = await copyExample(t, `${adapter}-${output}`);
			await writeFile(
				join(cwd, "vite.config.ts"),
				`export { default } from "../vite.config.ts";`,
			);
			await writeFile(
				join(cwd, "src", adapter === "cloudflare" ? "worker.ts" : "handler.ts"),
				`export default { fetch: () => Response.json(import.meta.env.PRERENDER) };`,
			);
			const server = await startServer({ cwd, mode: "dev" });
			try {
				const response = await fetch(`${server.url}/`);
				assert.equal(await response.json(), false);
			} finally {
				await server.stop();
			}
		});
	}
}

for (const [adapter, directory] of [
	["node", "dist/client"],
	["vercel", ".vercel/output/static"],
]) {
	it(`${adapter} refreshes prerendered pages without a client entry and removes them in server mode`, async (t) => {
		const cwd = await copyExample(t, `${adapter}-hybrid`);
		await rm(join(cwd, "public"), { force: true, recursive: true });
		const config = join(cwd, "vite.config.ts");
		const routes = join(cwd, "src/prerender.ts");
		const home = join(cwd, directory, "index.html");
		const obsolete = join(cwd, directory, "old.html");
		const edited = join(cwd, directory, "edited.html");
		const other = join(cwd, directory, "other.html");
		await writeFile(config, `export { default } from "../vite.config.ts";`);
		await writeFile(
			routes,
			`export default { getStaticPaths: () => ["/", "/old.html", "/edited.html"] };`,
		);
		await runBuild(cwd);
		assert.equal(await readFile(home, "utf8"), "<div>foo</div>");
		assert.ok(existsSync(obsolete));
		assert.ok(existsSync(edited));
		await writeFile(edited, "edited");
		await writeFile(other, "keep");
		await writeFile(
			routes,
			`export default { getStaticPaths: () => ["/", "/edited.html"] };`,
		);
		const handler = join(cwd, "src/handler.ts");
		await writeFile(
			handler,
			(await readFile(handler, "utf8")).replace("foo", "updated"),
		);
		await runBuild(cwd);
		assert.equal(await readFile(home, "utf8"), "<div>updated</div>");
		assert.ok(!existsSync(obsolete));
		assert.equal(await readFile(edited, "utf8"), "edited");
		await writeFile(
			config,
			`export { default } from "../../${adapter}-server/vite.config.ts";`,
		);
		await runBuild(cwd);
		assert.ok(!existsSync(home));
		assert.equal(await readFile(edited, "utf8"), "edited");
		assert.equal(await readFile(other, "utf8"), "keep");
	});
}

for (const adapter of adapters) {
	it(`${adapter} builds and previews hybrid routes with absolute output directories`, async (t) => {
		const cwd = await buildExample(t, `${adapter}-hybrid`);
		const output = join(cwd, "build #1");
		if (adapter === "netlify") {
			const config = await readFile(
				join(cwd, ".netlify/v1/config.json"),
				"utf8",
			);
			assert.equal(JSON.parse(config).headers[0].for, "/client-assets/*");
			assert.ok(
				existsSync(join(output, ".netlify/vite-deploy/server/index.mjs")),
			);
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
