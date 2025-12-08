import { spawn } from "node:child_process";

import fs from "node:fs";

import os from "node:os";

import path from "node:path";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";

const PORT = 9333;

const OUT = path.resolve("screenshots");

const BASE = "http://127.0.0.1:4173";

const shots = [ {
    name: "home-hero-desktop.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "home-mobile.png",
    url: "/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true
}, {
    name: "home-map-mobile.png",
    url: "/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true,
    script: "document.querySelector('.hero__visual').scrollIntoView({ block: 'center' })"
}, {
    name: "home-map-desktop.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "document.querySelector('#brest').scrollIntoView({ block: 'center', behavior: 'instant' })"
}, {
    name: "brest-map-mobile.png",
    url: "/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true,
    script: "document.querySelector('.brest__map-wrap').scrollIntoView({ block: 'center', behavior: 'instant' })"
}, {
    name: "home-hero-inbox.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "document.querySelectorAll('.hero-tab')[1].click()"
}, {
    name: "home-hero-docs.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "document.querySelectorAll('.hero-tab')[2].click()"
}, {
    name: "home-hero-quote.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "document.querySelectorAll('.hero-tab')[3].click()"
}, {
    name: "home-hero-inbox-mobile.png",
    url: "/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true,
    script: "document.querySelectorAll('.hero-tab')[1].click(); document.querySelector('.hero__visual').scrollIntoView({ block: 'center' })"
}, {
    name: "home-1c-slide-desktop.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "document.querySelector('#solutions').scrollIntoView(); document.querySelectorAll('.sol-tab')[0].click()"
}, {
    name: "vnedrenie-desktop.png",
    url: "/vnedrenie-ii-na-predpriyatii/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "vnedrenie-related-desktop.png",
    url: "/vnedrenie-ii-na-predpriyatii/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "document.querySelector('.related').scrollIntoView({ block: 'center' })"
}, {
    name: "ii-v-1c-desktop.png",
    url: "/ii-v-1c/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "ii-v-1c-mobile.png",
    url: "/ii-v-1c/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true
}, {
    name: "article-1c-desktop.png",
    url: "/blog/ii-v-1c-scenarii/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "article-1c-mobile.png",
    url: "/blog/ii-v-1c-scenarii/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true
}, {
    name: "seo-service-mobile.png",
    url: "/normokontrol/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true
}, {
    name: "seo-article-mobile.png",
    url: "/blog/normokontrol-eskd-ii/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true
}, {
    name: "seo-uslugi-desktop.png",
    url: "/uslugi/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "uslugi-groups-desktop.png",
    url: "/uslugi/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "window.scrollTo(0, 980)"
}, {
    name: "uslugi-groups-mobile.png",
    url: "/uslugi/",
    width: 390,
    height: 844,
    dsf: 2,
    mobile: true,
    script: "window.scrollTo(0, 900)"
}, {
    name: "seo-blog-desktop.png",
    url: "/blog/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "seo-404-desktop.png",
    url: "/404.html",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "seo-local-desktop.png",
    url: "/ai-dlya-biznesa-brest/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false
}, {
    name: "footer-check.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "document.querySelector('.footer__top').scrollIntoView({ block: 'start' })"
}, {
    name: "footer-word-check.png",
    url: "/",
    width: 1440,
    height: 900,
    dsf: 1,
    mobile: false,
    script: "window.scrollTo({ top: document.documentElement.scrollHeight, left: 0, behavior: 'instant' })"
} ];

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "qa-chrome-"));

const chrome = spawn(CHROME, [ "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank" ], {
    stdio: "ignore"
});

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getWsUrl() {
    for (let i = 0; i < 60; i += 1) {
        try {
            const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
            const list = await res.json();
            const page = list.find(t => t.type === "page");
            if (page) return page.webSocketDebuggerUrl;
        } catch {}
        await sleep(250);
    }
    throw new Error("CDP target not found");
}

class Cdp {
    constructor(ws) {
        this.ws = ws;
        this.id = 0;
        this.pending = new Map;
        ws.addEventListener("message", event => {
            const msg = JSON.parse(event.data);
            if (msg.id && this.pending.has(msg.id)) {
                const {resolve: resolve, reject: reject} = this.pending.get(msg.id);
                this.pending.delete(msg.id);
                if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
            }
        });
    }
    send(method, params = {}) {
        this.id += 1;
        const id = this.id;
        return new Promise((resolve, reject) => {
            this.pending.set(id, {
                resolve: resolve,
                reject: reject
            });
            this.ws.send(JSON.stringify({
                id: id,
                method: method,
                params: params
            }));
        });
    }
}

try {
    const wsUrl = await getWsUrl();
    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
        ws.addEventListener("open", resolve, {
            once: true
        });
        ws.addEventListener("error", reject, {
            once: true
        });
    });
    const cdp = new Cdp(ws);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    fs.mkdirSync(OUT, {
        recursive: true
    });
    const report = [];
    for (const shot of shots) {
        await cdp.send("Emulation.setDeviceMetricsOverride", {
            width: shot.width,
            height: shot.height,
            deviceScaleFactor: shot.dsf,
            mobile: shot.mobile
        });
        await cdp.send("Page.navigate", {
            url: BASE + shot.url
        });
        await sleep(1400);
        if (shot.script) {
            await cdp.send("Runtime.evaluate", {
                expression: shot.script
            });
            await sleep(900);
        }
        const metrics = await cdp.send("Runtime.evaluate", {
            expression: `(() => {\n        const vw = window.innerWidth;\n        const wide = [...document.querySelectorAll('body *')]\n          .filter((el) => {\n            const r = el.getBoundingClientRect();\n            return r.width > 0 && r.right > vw + 1 && getComputedStyle(el).position !== 'fixed';\n          })\n          .slice(0, 12)\n          .map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : '') + ' -> ' + Math.round(el.getBoundingClientRect().right));\n        return JSON.stringify({\n          vw,\n          scrollW: document.documentElement.scrollWidth,\n          clientW: document.documentElement.clientWidth,\n          title: document.title,\n          wide,\n        });\n      })()`,
            returnByValue: true
        });
        const info = JSON.parse(metrics.result.value);
        report.push({
            url: shot.url,
            ...info
        });
        const shotRes = await cdp.send("Page.captureScreenshot", {
            format: "png",
            fromSurface: true
        });
        fs.writeFileSync(path.join(OUT, shot.name), Buffer.from(shotRes.data, "base64"));
    }
    fs.writeFileSync(path.join(OUT, "qa-report.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    ws.close();
} finally {
    chrome.kill();
    await sleep(600);
    fs.rmSync(profile, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 250
    });
}
