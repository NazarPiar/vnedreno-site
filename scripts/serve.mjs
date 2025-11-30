import path from "node:path";

import { fileURLToPath } from "node:url";

import fs from "node:fs";

import { serveStatic } from "./server-utils.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const port = Number(process.env.PORT || 4173);

if (!fs.existsSync(path.join(root, "dist", "index.html"))) {
    console.error("Нет dist/index.html. Сначала выполните `npm run build`.");
    process.exit(1);
}

const server = serveStatic(path.join(root, "dist"));

server.listen(port, "127.0.0.1", () => {
    console.log(`\n  Внедрено landing → http://127.0.0.1:${port}\n`);
});
