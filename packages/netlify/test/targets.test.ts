import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
	mkdir,
	mkdtemp,
	readdir,
	readFile,
	rm,
	writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { it, type TestContext } from "node:test";
import { pathToFileURL } from "node:url";
import {
	exampleDir,
	runBuild,
	startServer,
} from "@vite-deploy/internal-helpers/test";
import { createBuilder, type InlineConfig, preview } from "vite";

const entries = {
	function: "v1/functions/netlify-vite-plugin.mjs",
	edge: "v1/edge-functions/netlify-vite-plugin.mjs",
	server: "v2/server/index.mjs",
};

async function project(t: TestContext) {
	const cwd = await mkdtemp(join(exampleDir("netlify-hybrid"), ".test-"));
	t.after(() => rm(cwd, { force: true, recursive: true }));
	await writeFile(
		join(cwd, "handler.ts"),
		`
		let release;
		const ready = new Promise(resolve => { release = resolve; });
		export default {
			async fetch(request, context) {
				const path = new URL(request.url).pathname;
				if (path === "/production") return new Response(String(arguments.length));
				if (path === "/first") await ready;
				if (path === "/second") release();
				const info = [
					arguments.length,
					context?.url.pathname ?? "none",
					Netlify.context.url.pathname,
					request.headers.get("x-build") ?? "local",
					import.meta.env.PRERENDER,
				];
				return new Response(info.join(" "), { headers: { "content-type": "text/html" } });
			},
		};
	`,
	);
	await writeFile(
		join(cwd, "routes.ts"),
		`export default { async getStaticPaths() { return (await import("./private-routes")).default; } };`,
	);
	await writeFile(
		join(cwd, "private-routes.ts"),
		`export default ["/", "/about"];`,
	);
	return cwd;
}

function configure(cwd: string, plugins: string, config = "") {
	return writeFile(
		join(cwd, "vite.config.ts"),
		`
		import netlify from "@netlify/vite-plugin";
		import deploy from "@vite-deploy/netlify";
		const handlerEntrypoint = "./handler.ts";
		const prerender = { entrypoint: "./routes.ts", headers: new Headers({ "x-build": "render" }), format: "directory" };
		export default { plugins: [${plugins}], ${config} };
	`,
	);
}

for (const [target, file] of Object.entries(entries)) {
	it(`uses ${target} arguments and isolates concurrent Netlify contexts`, async (t) => {
		const cwd = await project(t);
		await configure(
			cwd,
			`
			netlify({ build: { enabled: true, target: "${target}", displayName: "Example" } }),
			deploy({ output: "hybrid", target: "${target}", handlerEntrypoint, prerender })
		`,
		);
		const count = target === "edge" ? 1 : 2;
		const expected = (path: string) =>
			`${count} ${count === 1 ? "none" : path} ${path}`;
		await runBuild(cwd);
		const files = await readdir(join(cwd, ".netlify/vite-deploy/server"), {
			recursive: true,
		});
		assert.ok(!files.some((file) => file.includes("private-routes")));
		assert.equal(
			await readFile(join(cwd, "dist/about/index.html"), "utf8"),
			`${expected("/about")} render true`,
		);
		const entry = await import(pathToFileURL(join(cwd, ".netlify", file)).href);
		const request = new Request("https://example.com/production");
		const response =
			target === "server"
				? await entry.default.fetch(request, {})
				: await entry.default(request, {});
		assert.equal(await response.text(), String(count));
		if (target !== "server") assert.equal(entry.config.name, "Example");
		if (target === "function") assert.equal(entry.config.preferStatic, true);
		if (target === "edge") {
			assert.ok(entry.config.excludedPath.includes("/"));
			assert.ok(entry.config.excludedPath.includes("/about"));
			assert.ok(!entry.config.excludedPath.includes("/production"));
		}
		for (const mode of ["dev", "preview"] as const) {
			const server = await startServer({ cwd, mode });
			try {
				const get = async (path: string) => {
					const res = await fetch(server.url + path, {
						signal: AbortSignal.timeout(10000),
					});
					const body = await res.text();
					assert.equal(res.status, 200, body);
					return body;
				};
				assert.equal(
					await get("/"),
					`${expected("/")} ${mode === "dev" ? "local false" : "render true"}`,
				);
				if (mode === "preview") {
					assert.equal(
						await get("/about/"),
						`${expected("/about")} render true`,
					);
				}
				const paths = ["/first", "/second"];
				assert.deepEqual(
					await Promise.all(paths.map(get)),
					paths.map((path) => `${expected(path)} local false`),
				);
			} finally {
				await server.stop();
			}
		}
	});
}

for (const output of ["hybrid", "static"]) {
	it(`discards the ${output} prerender handler before preview in the same process`, async (t) => {
		const root = await project(t);
		await configure(
			root,
			`netlify({ build: { enabled: true } }), deploy({ output: "${output}", handlerEntrypoint, prerender })`,
		);
		const config: InlineConfig = {
			root,
			logLevel: "silent",
			preview: { port: 0 },
		};
		const builder = await createBuilder(config, null);
		await builder.buildApp();
		const server = await preview(config);
		try {
			const response = await fetch(
				new URL("/anything", server.resolvedUrls?.local[0]),
			);
			assert.equal(response.status, output === "static" ? 404 : 200);
			if (output === "hybrid") {
				assert.equal(
					await response.text(),
					"2 /anything /anything local false",
				);
			}
		} finally {
			await server.close();
		}
	});
}

const edgeServer = `netlify({ build: { enabled: true, target: "edge" } }),
	deploy({ output: "server", target: "edge", handlerEntrypoint })`;

for (const [scope, input, ssr] of [
	["top-level", `input: "./page.html"`, `build: { ssr: "./other.js" }`],
	[
		"environment",
		`environments: { client: { input: "./page.html" } }`,
		`environments: { ssr: { build: { ssr: "./other.js" } } }`,
	],
]) {
	it(`builds the ${scope} client input and excludes it from Edge routing`, async (t) => {
		const cwd = await project(t);
		await writeFile(join(cwd, "page.html"), "<h1>Client page</h1>");
		await configure(cwd, edgeServer, input);
		await runBuild(cwd);
		assert.match(
			await readFile(join(cwd, "dist/page.html"), "utf8"),
			/Client page/,
		);
		const entry = await import(
			pathToFileURL(join(cwd, ".netlify", entries.edge)).href
		);
		assert.ok(entry.config.excludedPath.includes("/page"));
	});

	it(`rejects ${scope} SSR entries that would override handlerEntrypoint`, async (t) => {
		const cwd = await project(t);
		await writeFile(
			join(cwd, "other.js"),
			`export default { fetch: () => new Response("wrong handler") };`,
		);
		await configure(cwd, edgeServer, ssr);
		await assert.rejects(runBuild(cwd), /build\.ssr.*handlerEntrypoint/);
		assert.ok(!existsSync(join(cwd, ".netlify", entries.edge)));
	});
}

it("cleans only generated entries when switching targets and disabling packaging", async (t) => {
	const cwd = await project(t);
	const root = join(cwd, ".netlify");
	await mkdir(join(root, "v1/functions"), { recursive: true });
	const legacy = join(root, "v1/functions/index.mjs");
	await writeFile(
		legacy,
		`throw new Error("Do not execute"); var config = { generator: "@vite-deploy/netlify@0.3.2" }; export { config };`,
	);
	const other = join(root, "v1/functions/other.mjs");
	const skew = join(root, "v1/skew-protection.json");
	await writeFile(other, "export default () => {};");
	await writeFile(skew, "{}");
	const config = join(root, "v1/config.json");
	await writeFile(
		config,
		JSON.stringify({
			redirects: [],
			headers: [{ for: "/assets/*", values: { foo: "bar" } }],
		}),
	);
	for (const target of ["function", "edge", "server"]) {
		await configure(
			cwd,
			`
			netlify({ build: { enabled: true, target: "${target}" } }),
			deploy({ output: "hybrid", target: "${target}", handlerEntrypoint })
		`,
		);
		await runBuild(cwd);
		assert.ok(!existsSync(legacy));
		for (const [name, path] of Object.entries(entries)) {
			assert.equal(existsSync(join(root, path)), name === target);
		}
		assert.ok(!existsSync(join(cwd, "dist/index.html")));
	}
	for (const plugin of ["netlify()", "netlify({ build: { enabled: true } })"]) {
		await configure(
			cwd,
			`${plugin}, deploy({ output: "static", handlerEntrypoint, prerender })`,
		);
		await runBuild(cwd);
		for (const path of Object.values(entries))
			assert.ok(!existsSync(join(root, path)));
		assert.ok(!existsSync(join(root, "vite-deploy/server")));
		assert.ok(existsSync(join(cwd, "dist/index.html")));
	}
	assert.equal(await readFile(other, "utf8"), "export default () => {};");
	assert.equal(await readFile(skew, "utf8"), "{}");
	const result = JSON.parse(await readFile(config, "utf8"));
	assert.deepEqual(result.redirects, []);
	assert.deepEqual(result.headers, [
		{
			for: "/assets/*",
			values: {
				foo: "bar",
				"Cache-Control": "public, max-age=31536000, immutable",
			},
		},
	]);
});

it("removes only the static build's files from a shared output directory", async (t) => {
	const cwd = await project(t);
	const shared = join(cwd, "shared");
	await mkdir(shared);
	await writeFile(join(shared, "keep.txt"), "keep");
	await configure(
		cwd,
		`netlify(), deploy({ output: "static", handlerEntrypoint }), {
		name: "shared-output",
		configEnvironment(name, config) {
			if (name === "ssr") Object.assign(config.build, { outDir: "shared", emptyOutDir: false });
		}
	}`,
	);
	await runBuild(cwd);
	assert.deepEqual(await readdir(shared), ["keep.txt"]);
	assert.ok(!existsSync(join(cwd, "dist/index.html")));
});

it("cleans the actual server outputs and preserves same-named files in outDir", async (t) => {
	const cwd = await project(t);
	const server = join(cwd, ".netlify/vite-deploy/server");
	await mkdir(server, { recursive: true });
	await writeFile(join(server, "index.mjs"), "keep");
	await configure(
		cwd,
		`netlify(), deploy({ output: "static", handlerEntrypoint })`,
		`environments: { ssr: { build: {
			emptyOutDir: false,
			rolldownOptions: { output: [{ dir: "one" }, { dir: "two" }] }
		} } }`,
	);
	await runBuild(cwd);
	assert.equal(await readFile(join(server, "index.mjs"), "utf8"), "keep");
	for (const dir of ["one", "two"]) {
		assert.ok(!existsSync(join(cwd, dir, "index.mjs")));
	}
});

it("stops before overwriting an unrecognized entry", async (t) => {
	const cwd = await project(t);
	const dir = join(cwd, ".netlify/v1/functions");
	await mkdir(dir, { recursive: true });
	const path = join(dir, "netlify-vite-plugin.mjs");
	await configure(
		cwd,
		`netlify({ build: { enabled: true } }), deploy({ output: "server", handlerEntrypoint })`,
	);
	for (const contents of [
		`const other = { generator: "@netlify/vite-plugin@3.2.0" }; export const config = { generator: "other" };`,
		`export const config = { generator: "@netlify/vite-plugin@3.2.0", ...custom };`,
		`export const config = { generator: "@netlify/vite-plugin@3.2.0", generator: "other" };`,
	]) {
		await writeFile(path, contents);
		await assert.rejects(
			runBuild(cwd),
			/config.generator.*netlify-vite-plugin.mjs/,
		);
		assert.equal(await readFile(path, "utf8"), contents);
	}
});

for (const [plugins, message] of [
	[`deploy({ output: "static", handlerEntrypoint })`, /@netlify\/vite-plugin/],
	[
		`netlify(), deploy({ output: "server", handlerEntrypoint })`,
		/build.enabled/,
	],
	[`netlify(), deploy({ output: "static" })`, /handlerEntrypoint/],
	[
		`netlify({ build: { enabled: true } }), deploy({ output: "static", handlerEntrypoint, target: "edge" })`,
		/same target.*edge/,
	],
	[
		`netlify({ build: { enabled: true } }), deploy({ output: "hybrid", handlerEntrypoint, target: "edge" })`,
		/same target.*edge/,
	],
] as const) {
	it(`rejects invalid configuration: ${plugins}`, async (t) => {
		const cwd = await project(t);
		await configure(cwd, plugins);
		await assert.rejects(runBuild(cwd), message);
	});
}
