import type { ResolvedConfig } from "vite";

export function validatePlugin(
	config: ResolvedConfig,
	host: "cloudflare" | "netlify",
): void {
	const peer = `vite-plugin-${host}`;
	const adapter = `@vite-deploy/${host}`;
	const names = config.plugins.map((plugin) => plugin.name);
	const index = names.indexOf(peer);
	if (
		index < 0 ||
		index !== names.lastIndexOf(peer) ||
		index > names.indexOf(`${adapter}:config`)
	) {
		throw new Error(
			`Register ${host}() from @${host}/vite-plugin exactly once before ${adapter} in your Vite plugins.`,
		);
	}
}
