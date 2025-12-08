import fs from "node:fs";

import path from "node:path";

import { fileURLToPath } from "node:url";

import { site } from "../src/content.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const dist = path.join(root, "dist");

const build = JSON.parse(fs.readFileSync(path.join(dist, "build.json"), "utf8"));

const key = process.env.INDEXNOW_KEY || build.indexnowKey;

const host = new URL(site.url).host;

const urlList = build.routes.map(route => `${site.url}${route}`);

const payload = {
    host: host,
    key: key,
    keyLocation: `${site.url}/${key}.txt`,
    urlList: urlList
};

const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: {
        "Content-Type": "application/json; charset=utf-8"
    },
    body: JSON.stringify(payload)
});

console.log(`IndexNow: ${response.status} ${response.statusText} — ${urlList.length} URL для ${host}`);

if (!response.ok) {
    console.error(await response.text());
    process.exitCode = 1;
}
