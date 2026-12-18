import { renderToResponse } from "@astrojs/runtime";
import Page from "./Page.astro";

export default {
	fetch(request) {
		if (new URL(request.url).pathname !== "/") {
			return new Response("Not found", { status: 404 });
		}

		return renderToResponse(Page, {
			request,
			props: { platform: "Cloudflare Workers" },
		});
	},
} satisfies ExportedHandler<Env>;
