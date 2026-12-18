import express from "express";
import { toFetchHandler } from "srvx/node";

const app = express();

if (import.meta.env.DEV || import.meta.env.PRERENDER) {
	app.get("/", (_req, res) => res.send("<div>foo</div>"));
}

app.get("/*splat", (req, res) =>
	res.type("text").send(`Running ${req.url} in ${navigator.userAgent}!`),
);

export default {
	fetch: toFetchHandler(app),
} satisfies ExportedHandler<Env>;
