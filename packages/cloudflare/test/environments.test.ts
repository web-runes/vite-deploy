import assert from "node:assert/strict";
import {
	cp,
	mkdir,
	mkdtemp,
	readdir,
	readFile,
	rm,
	writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { it, type TestContext } from "node:test";
import { exampleDir, runBuild } from "@vite-deploy/internal-helpers/test";
import { assertWorkerBundle, workerOutputDir } from "./output.ts";

async function project(t: TestContext, plugins: string) {
	const example = exampleDir("cloudflare-hybrid");
	const cwd = await mkdtemp(join(example, ".test-"));
	t.after(() => rm(cwd, { force: true, recursive: true }));
	for (const file of ["src", "cloudflare.config.ts"]) {
		await cp(join(example, file), join(cwd, file), { recursive: true });
	}
	await writeFile(
		join(cwd, "vite.config.ts"),
		`import { cloudflare } from "@cloudflare/vite-plugin";
		import deploy from "@vite-deploy/cloudflare";
		export default {
			environments: { jobs: { build: { outDir: "other/jobs" } } },
			plugins: [${plugins}],
		};`,
	);
	return cwd;
}

it("prerenders the named entry Worker and preserves other environments", async (t) => {
	const cwd = await project(
		t,
		`
		cloudflare({
			inspectorPort: 0,
			viteEnvironment: { name: "web" },
			auxiliaryWorkers: [{
				config: { name: "backend", compatibilityDate: "2026-12-18", entrypoint: "./src/worker.ts" },
			}],
		}),
		deploy({ serverEnvironment: "web", output: "hybrid", prerender: { entrypoint: "./src/prerender.ts" } })
	`,
	);
	await mkdir(join(cwd, "other"));
	const sentinel = join(cwd, "other/keep.txt");
	await writeFile(sentinel, "keep");
	await runBuild(cwd);
	assert.equal(await readFile(sentinel, "utf8"), "keep");
	const output = workerOutputDir(cwd);
	assert.equal(
		await readFile(join(output, "assets/index.html"), "utf8"),
		"<div>foo</div>",
	);
	assertWorkerBundle(output);
	assert.deepEqual(await readdir(join(output, "../backend/bundle")), [
		"index.js",
	]);
});

it("rejects a server environment that is not the entry Worker", async (t) => {
	const cwd = await project(
		t,
		`cloudflare(), deploy({ output: "server", serverEnvironment: "jobs" })`,
	);
	await assert.rejects(runBuild(cwd), /serverEnvironment.*jobs.*entry Worker/);
});

it("reports a missing Cloudflare plugin", async (t) => {
	const cwd = await project(t, `deploy({ output: "server" })`);
	await assert.rejects(runBuild(cwd), /@cloudflare\/vite-plugin/);
});
