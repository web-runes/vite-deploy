import { hash } from "node:crypto";
import { mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";

export function prerenderedPages(cacheDir: string, directory: string) {
	const manifest = join(
		cacheDir,
		"vite-deploy",
		`${hash("sha256", directory)}.json`,
	);
	const pages = new Map<string, string>();

	return {
		async clear(): Promise<void> {
			const previous = await readFile(manifest, "utf8").catch((error) => {
				if (error.code !== "ENOENT") throw error;
			});
			if (!previous) return;
			for (const [file, digest] of Object.entries(JSON.parse(previous))) {
				const path = resolve(directory, file);
				if (!path.startsWith(`${directory}${sep}`)) continue;
				try {
					if ((await realpath(path)) !== path) continue;
					if (hash("sha256", await readFile(path)) === digest) await rm(path);
				} catch (error) {
					if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
				}
			}
			await rm(manifest, { force: true });
		},
		async write(filename: string, html: string): Promise<void> {
			const path = join(directory, filename);
			if (!path.startsWith(`${directory}${sep}`)) {
				throw new Error(
					`Prerendered path ${filename} is outside ${directory}.`,
				);
			}
			await mkdir(dirname(path), { recursive: true });
			try {
				await writeFile(path, html, { flag: "wx" });
			} catch (error) {
				if ((error as NodeJS.ErrnoException).code === "EEXIST") return;
				throw error;
			}
			pages.set(relative(directory, path), hash("sha256", html));
		},
		async save(): Promise<void> {
			if (!pages.size) return;
			await mkdir(dirname(manifest), { recursive: true });
			await writeFile(manifest, JSON.stringify(Object.fromEntries(pages)));
		},
	};
}
