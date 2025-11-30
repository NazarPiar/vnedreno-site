import fs from "node:fs";

import path from "node:path";

import http from "node:http";

const mime = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".ico": "image/x-icon",
    ".map": "application/json; charset=utf-8"
};

export function createStaticHandler(rootDir, options = {}) {
    const dist = path.resolve(rootDir);
    const inject = options.inject;
    return async function handler(req, res) {
        try {
            const requestUrl = new URL(req.url || "/", "http://localhost");
            let pathname = decodeURIComponent(requestUrl.pathname);
            let filePath = path.resolve(dist, `.${pathname}`);
            if (!filePath.startsWith(dist)) {
                res.writeHead(403);
                res.end("forbidden");
                return;
            }
            let stat = await fs.promises.stat(filePath).catch(() => null);
            if (stat && stat.isDirectory()) {
                const dirIndex = path.join(filePath, "index.html");
                const dirStat = await fs.promises.stat(dirIndex).catch(() => null);
                if (dirStat) {
                    filePath = dirIndex;
                    stat = dirStat;
                    pathname = pathname.endsWith("/") ? `${pathname}index.html` : `${pathname}/index.html`;
                }
            }
            if (!stat && !path.extname(filePath)) {
                const dirIndex = path.join(filePath, "index.html");
                const dirStat = await fs.promises.stat(dirIndex).catch(() => null);
                if (dirStat) {
                    filePath = dirIndex;
                    stat = dirStat;
                }
            }
            if (!stat || stat.isDirectory()) {
                const fallback = path.join(dist, "index.html");
                stat = await fs.promises.stat(fallback).catch(() => null);
                if (!stat) {
                    res.writeHead(404);
                    res.end("not found");
                    return;
                }
                filePath = fallback;
                pathname = "/index.html";
            }
            const ext = path.extname(filePath).toLowerCase();
            const isHtml = ext === ".html";
            let body = await fs.promises.readFile(filePath);
            if (isHtml && inject) {
                body = Buffer.from(inject(body.toString("utf8")), "utf8");
            }
            const immutable = /\/assets\/|\/fonts\//.test(pathname);
            res.writeHead(200, {
                "Content-Type": mime[ext] || "application/octet-stream",
                "Content-Length": body.length,
                "Cache-Control": isHtml ? "no-cache" : immutable ? "public, max-age=31536000, immutable" : "public, max-age=3600",
                "X-Content-Type-Options": "nosniff",
                "Referrer-Policy": "strict-origin-when-cross-origin",
                "X-Frame-Options": "SAMEORIGIN"
            });
            if (req.method === "HEAD") res.end(); else res.end(body);
        } catch (error) {
            console.error(error);
            res.writeHead(500);
            res.end("internal error");
        }
    };
}

export function serveStatic(rootDir, options = {}) {
    return http.createServer(createStaticHandler(rootDir, options));
}
