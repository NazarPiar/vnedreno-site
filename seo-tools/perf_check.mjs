// Замер Core Web Vitals на проде: node tools/perf_check.mjs [url ...]
const PORT = Number(process.env.CDP_PORT || 9334);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OBSERVER = `(() => {
  window.__v = { lcp: 0, cls: 0, fcp: 0, ttfb: 0, dom: 0, load: 0, long: 0, longMax: 0 };
  new PerformanceObserver((l) => {
    const e = l.getEntries().pop();
    if (e) window.__v.lcp = Math.round(e.startTime);
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value;
    window.__v.cls = Math.round(window.__v.cls * 1000) / 1000;
  }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      window.__v.long += e.duration;
      window.__v.longMax = Math.max(window.__v.longMax, Math.round(e.duration));
    }
  }).observe({ type: 'longtask', buffered: true });
  addEventListener('load', () => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paint = Object.fromEntries(performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]));
    window.__v.ttfb = nav ? Math.round(nav.responseStart) : 0;
    window.__v.dom = nav ? Math.round(nav.domContentLoadedEventEnd) : 0;
    window.__v.load = nav ? Math.round(nav.loadEventEnd) : 0;
    window.__v.fcp = paint['first-contentful-paint'] || 0;
    window.__v.req = performance.getEntriesByType('resource').length;
    window.__v.bytes = Math.round(performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0) / 1024);
    window.__v.blocked = nav ? Math.round(nav.responseStart - nav.requestStart) : 0;
  });
})()`;

const urls = process.argv.slice(2);
if (!urls.length) urls.push('https://vnedreno.by/', 'https://vnedreno.by/ai-dlya-biznesa-brest/');

const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = list.find((t) => t.type === 'page' && !t.url.includes('vh173.hoster.by')) || list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener('message', ({ data }) => {
  const msg = JSON.parse(data);
  const cb = pending.get(msg.id);
  if (cb) { pending.delete(msg.id); msg.error ? cb.reject(new Error(JSON.stringify(msg.error))) : cb.resolve(msg.result); }
});
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
const call = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
async function evaluate(expression) {
  const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500));
  return r.result.value;
}
await call('Page.enable');
await call('Runtime.enable');
await call('Network.enable');
await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
const reg = await call('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVER });
const transfer = new Map();
ws.addEventListener('message', ({ data }) => {
  const msg = JSON.parse(data);
  if (msg.method === 'Network.loadingFinished' && msg.params.encodedDataLength != null) transfer.set(msg.params.requestId, msg.params.encodedDataLength);
});
for (const url of urls) {
  await call('Page.navigate', { url });
  await sleep(7000);
  const v = await evaluate('JSON.stringify(window.__v)');
  const stats = await evaluate(`(() => {
    const res = performance.getEntriesByType('resource').map((r) => ({ url: r.name.replace('https://vnedreno.by/', ''), kind: r.initiatorType, ms: Math.round(r.responseEnd - r.startTime), size: Math.round((r.transferSize || 0) / 1024) }));
    return JSON.stringify({ total: Math.round(performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0) / 1024), slow: res.filter((r) => r.ms > 300).slice(0, 8), big: res.sort((a, b) => b.size - a.size).slice(0, 6), images: res.filter((r) => r.kind === 'img' || /\\.(png|jpe?g|webp|avif|svg)/.test(r.url)).map((r) => r.url + ' ' + r.size + 'KB ' + r.ms + 'ms'), noDim: [...document.querySelectorAll('img')].filter((i) => !i.width || !i.height).length, eager: [...document.querySelectorAll('script[src]')].length, pre: [...document.querySelectorAll('link[rel=preload]')].map((l) => l.href.split('/').pop()) });
  })()`);
  console.log(url);
  console.log('  vitals:', v);
  console.log('  stats: ', stats);
}
await call('Page.removeScriptToEvaluateOnNewDocument', { identifier: reg.identifier });
ws.close();
