import { createServer, type RequestListener } from "node:http";
import { fileURLToPath } from "node:url";
import sirv from "sirv";
import { toNodeHandler } from "srvx/node";
import app from "./handler";

const port = Number(process.env.PORT ?? 3000);
const assets = sirv(fileURLToPath(new URL("../client/", import.meta.url)));
const handle = toNodeHandler(app.fetch) as RequestListener;

createServer((req, res) => {
	if (req.method === "GET" || req.method === "HEAD") {
		return assets(req, res, () => handle(req, res));
	}
	handle(req, res);
}).listen(port, () => {
	console.log(`Ready at http://localhost:${port}`);
});
