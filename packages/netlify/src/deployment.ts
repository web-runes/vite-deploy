import { lstatSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { BuildTarget } from "@netlify/vite-plugin";
import { type ESTree, parseSync } from "vite";

const entries = {
	function: "v1/functions/netlify-vite-plugin.mjs",
	edge: "v1/edge-functions/netlify-vite-plugin.mjs",
	server: "v2/server/index.mjs",
	legacy: "v1/functions/index.mjs",
};

function readGenerator(config: ESTree.ObjectExpression) {
	let generator: string | undefined;
	for (const property of config.properties) {
		if (property.type !== "Property" || property.computed) return;
		const { key, value } = property;
		if (key.type !== "Identifier" && key.type !== "Literal") return;
		if ((key.type === "Identifier" ? key.name : key.value) !== "generator")
			continue;
		if (
			generator !== undefined ||
			value.type !== "Literal" ||
			typeof value.value !== "string"
		)
			return;
		generator = value.value;
	}
	return generator;
}

function isGeneratedEntry(path: string, source: string, generator: string) {
	const { program, errors } = parseSync(path, source);
	if (errors.length) return false;
	let exported: string | undefined;
	const objects = new Map<string, ESTree.ObjectExpression>();
	for (const statement of program.body) {
		const direct = statement.type === "ExportNamedDeclaration";
		if (direct && !statement.source) {
			for (const { local, exported: name } of statement.specifiers) {
				if (
					name.type === "Identifier" &&
					name.name === "config" &&
					local.type === "Identifier"
				) {
					exported = local.name;
				}
			}
		}
		const declaration = direct ? statement.declaration : statement;
		if (declaration?.type !== "VariableDeclaration") continue;
		for (const { id, init } of declaration.declarations) {
			if (id.type !== "Identifier" || init?.type !== "ObjectExpression")
				continue;
			if (direct && id.name === "config") exported = id.name;
			objects.set(id.name, init);
		}
	}
	const config = exported && objects.get(exported);
	return config && readGenerator(config)?.startsWith(`${generator}@`);
}

async function findEntries(root: string) {
	const found = [];
	for (const [target, file] of Object.entries(entries)) {
		const path = join(root, ".netlify", file);
		const stat = lstatSync(path, { throwIfNoEntry: false });
		if (!stat) continue;
		const generator =
			target === "legacy" ? "@vite-deploy/netlify" : "@netlify/vite-plugin";
		if (
			!stat.isFile() ||
			!isGeneratedEntry(path, await readFile(path, "utf8"), generator)
		) {
			throw new Error(
				`Cannot verify config.generator in ${path}. Move the file before building.`,
			);
		}
		found.push({ path, target });
	}
	return found;
}

export async function clearEntries(root: string): Promise<void> {
	for (const { path } of await findEntries(root)) await rm(path);
}

export async function finalizeEntry(
	root: string,
	target: BuildTarget,
	isStatic: boolean,
): Promise<void> {
	const found = await findEntries(root);
	if (found.length !== 1 || found[0].target !== target) {
		throw new Error(
			`Expected .netlify/${entries[target]}. Set build.enabled to true and use the same target "${target}" in @netlify/vite-plugin and @vite-deploy/netlify.`,
		);
	}
	if (isStatic) await rm(found[0].path);
}

export async function addCacheRule(
	root: string,
	assetsDir: string,
): Promise<void> {
	const path = join(root, ".netlify/v1/config.json");
	const config = JSON.parse(
		await readFile(path, "utf8").catch((error) => {
			if (error.code === "ENOENT") return "{}";
			throw error;
		}),
	);
	const pattern = `/${assetsDir}/*`;
	config.headers ??= [];
	let rule = config.headers.find(
		(header: { for: string }) => header.for === pattern,
	);
	if (!rule) {
		rule = { for: pattern, values: {} };
		config.headers.push(rule);
	}
	if (
		Object.keys(rule.values).some(
			(key) => key.toLowerCase() === "cache-control",
		)
	)
		return;
	rule.values["Cache-Control"] = "public, max-age=31536000, immutable";
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, JSON.stringify(config));
}
