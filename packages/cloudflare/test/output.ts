import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function workerOutputDir(cwd: string): string {
	return join(cwd, ".cloudflare/output/v1/workers/default");
}

export function assertWorkerBundle(outputDir: string): void {
	const config = JSON.parse(
		readFileSync(join(outputDir, "worker.config.json"), "utf8"),
	);
	assert.equal(config.manifest.mainModule, "index.mjs");
	assert.ok(existsSync(join(outputDir, "bundle/index.mjs")));
	assert.ok(!existsSync(join(outputDir, "bundle/prerender.mjs")));
}
