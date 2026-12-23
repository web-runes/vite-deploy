import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";

export function assertFunctionBundle(cwd: string): void {
	const dir = join(cwd, ".netlify/v1/functions");
	assert.ok(existsSync(join(dir, "netlify-vite-plugin.mjs")));
	assert.ok(!existsSync(join(dir, "index.mjs")));
	assert.ok(existsSync(join(cwd, ".netlify/vite-deploy/server/index.mjs")));
}
