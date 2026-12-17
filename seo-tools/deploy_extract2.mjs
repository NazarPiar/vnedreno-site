// Распаковка архива в панели ISPmanager: работает и с таблицей <tr>, и с isp-list-table-mobile-row.
import fs from 'node:fs';
const zip = 'vnedreno-seo-2026-12-17.zip';
const tabs = await (await fetch('http://127.0.0.1:9334/json/list')).json();
const tab = tabs.find(t => t.type === 'page' && t.url.includes('vh173.hoster.by'));
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener('message', ({ data }) => {
  const result = JSON.parse(data);
  const callback = pending.get(result.id);
  if (callback) { pending.delete(result.id); result.error ? callback.reject(new Error(JSON.stringify(result.error))) : callback.resolve(result.result); }
});
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
function call(method, params = {}) {
  return new Promise((resolve, reject) => { const next = ++id; pending.set(next, { resolve, reject }); ws.send(JSON.stringify({ id: next, method, params })); });
}
async function evaluate(expression) {
  const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function click(expression) {
  const point = await evaluate(`(() => { const element = ${expression}; if (!element) throw new Error('Control not found'); const r = element.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight || !element.contains(document.elementFromPoint(x,y))) throw new Error('Control is not visible: ' + JSON.stringify({x,y})); return { x,y }; })()`);
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
  await new Promise(resolve => setTimeout(resolve, 600));
}
const ROW = `[...document.querySelectorAll('tr, isp-list-table-mobile-row')].find(e => e.textContent.includes(${JSON.stringify(zip)}) && e.checkVisibility())`;
const SCROLL = `(async () => {
  const row = ${ROW};
  if (!row) throw new Error('Zip row missing');
  for (let i = 0; i < 24; i++) {
    const r = row.getBoundingClientRect();
    if (r.top >= 60 && r.bottom <= innerHeight - 60) break;
    const delta = r.top - innerHeight / 2;
    let node = row.parentElement, moved = false;
    while (node) {
      const oy = getComputedStyle(node).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && node.scrollHeight > node.clientHeight) { node.scrollTop += delta; moved = true; break; }
      node = node.parentElement;
    }
    if (!moved) window.scrollBy(0, delta);
    await new Promise(r => setTimeout(r, 250));
  }
  const final = row.getBoundingClientRect();
  if (final.top < 40 || final.bottom > innerHeight - 40) throw new Error('Row stays off-screen: ' + JSON.stringify(final));
  return final.toJSON();
})()`;
try {
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  console.log('row:', JSON.stringify(await evaluate(SCROLL)));
  await click(`(${ROW}).querySelector('button[icon="o-kebab"]')`);
  await click(`[...document.querySelectorAll('span.label')].find(e => e.textContent.trim() === 'Извлечь' && e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= innerHeight)`);
  const form = await evaluate('document.body.innerText.slice(-4000)');
  console.log('form:', form.slice(-1500));
  if (!form.includes(zip) || !/перезапис|замен|overwrite/i.test(form)) throw new Error('Unexpected extraction form');
  const shot = await call('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('tmp/extract-confirm.png', Buffer.from(shot.data, 'base64'));
  await click(`[...document.querySelectorAll('button')].filter(e => e.textContent.trim() === 'Извлечь' && e.checkVisibility() && e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= innerHeight).sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0]`);
  await new Promise(resolve => setTimeout(resolve, 3000));
  console.log('after:', (await evaluate('document.body.innerText')).slice(-700).replace(/\s+/g, ' '));
} finally { ws.close(); }
