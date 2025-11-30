import fs from "node:fs";

import http from "node:http";

import path from "node:path";

import { fileURLToPath } from "node:url";

import { buildAll } from "./build.mjs";

import { createStaticHandler } from "./server-utils.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const port = Number(process.env.PORT || 4173);

const clients = new Set;

let building = false;

let queued = false;

let timer;

const reloadScript = '<script data-dev-reload>(function(){var s=new EventSource("/__dev");s.onmessage=function(){location.reload()};})();<\/script>';

const staticHandler = createStaticHandler(path.join(root, "dist"), {
    inject: html => html.replace("</body>", `${reloadScript}</body>`)
});

const server = http.createServer((req, res) => {
    if (req.url && req.url.startsWith("/__dev")) {
        res.writeHead(200, {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive"
        });
        res.write("retry: 800\n\n");
        clients.add(res);
        req.on("close", () => clients.delete(res));
        return;
    }
    staticHandler(req, res);
});

function broadcast() {
    for (const client of clients) client.write("data: reload\n\n");
}

async function rebuild(label = "") {
    if (building) {
        queued = true;
        return;
    }
    building = true;
    const started = Date.now();
    try {
        await buildAll();
        console.log(`  ↻ пересобрано ${label}${Date.now() - started} мс`);
        broadcast();
    } catch (error) {
        console.error("\nОшибка сборки:\n", error.message);
    } finally {
        building = false;
        if (queued) {
            queued = false;
            rebuild("(queued) ");
        }
    }
}

function schedule(reason) {
    clearTimeout(timer);
    timer = setTimeout(() => rebuild(`${reason} `), 180);
}

function watchDir(dir) {
    if (!fs.existsSync(dir)) return;
    fs.watch(dir, {
        recursive: true
    }, (_event, name) => {
        if (!name) return schedule("");
        const normalized = String(name).replaceAll("\\", "/");
        if (normalized.includes(".build") || normalized.includes("dist")) return;
        schedule(normalized.split("/").pop());
    });
}

await rebuild("initial ");

server.listen(port, "127.0.0.1", () => {
    console.log(`\n  Внедрено dev → http://127.0.0.1:${port}\n  Жду изменения в src/ и public/…\n`);
    watchDir(path.join(root, "src"));
    watchDir(path.join(root, "public"));
});

setInterval(() => {
    for (const client of clients) client.write(": ping\n\n");
}, 25e3).unref();
