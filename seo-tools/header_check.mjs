import fs from 'node:fs';
import path from 'node:path';

const port = process.env.CDP_PORT || 9334;
const base = process.env.TEST_BASE || 'http://127.0.0.1:8099';
const output = process.env.SHOT_DIR || path.resolve('tmp');
const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
const pending = new Map();
const errors = [];
let id = 0;
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args.map(a => a.value ?? a.description).join(' '));
  const entry = pending.get(message.id);
  if (!entry) return;
  pending.delete(message.id);
  clearTimeout(entry.timer);
  if (message.error) entry.reject(new Error(JSON.stringify(message.error)));
  else entry.resolve(message.result);
});
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
function call(method, params = {}) {
  return new Promise((resolve, reject) => {
    const next = ++id;
    const timer = setTimeout(() => { pending.delete(next); reject(new Error(`Timeout: ${method}`)); }, 20000);
    pending.set(next, { resolve, reject, timer });
    ws.send(JSON.stringify({ id: next, method, params }));
  });
}
async function evaluate(expression) {
  const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function settle() {
  return evaluate('(async () => { await document.fonts.ready; await new Promise(r => setTimeout(r, 350)); return document.readyState; })()');
}
async function click(selector) {
  const rect = await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', ...rect, button: 'left', clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...rect, button: 'left', clickCount: 1 });
  await settle();
}
const metrics = `(() => {
  const header = document.querySelector('.site-header');
  const rect = header.getBoundingClientRect();
  const style = getComputedStyle(header);
  return { y: rect.y, height: rect.height, width: rect.width, viewport: document.documentElement.clientWidth, background: style.backgroundColor, backdrop: style.backdropFilter, transition: style.transitionDuration, overflowX: getComputedStyle(document.body).overflowX, grain: getComputedStyle(document.body, '::after').display, scrollY, horizontalOverflow: document.documentElement.scrollWidth > innerWidth, expanded: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), locked: document.documentElement.classList.contains('is-locked') };
})()`;
function validate(value, mobile, label) {
  if (Math.abs(value.y) > 0.5 || value.horizontalOverflow || Math.abs(value.width - value.viewport) > 1) throw new Error(`${label}: geometry ${JSON.stringify(value)}`);
  if (mobile && (value.background !== 'rgb(241, 239, 232)' || value.grain !== 'none' || value.backdrop !== 'none' || value.transition !== '0s' || value.overflowX !== 'clip')) throw new Error(`${label}: mobile styles ${JSON.stringify(value)}`);
}
async function screenshot(name) {
  const result = await call('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(output, name + '.png'), Buffer.from(result.data, 'base64'));
}
try {
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled', { cacheDisabled: true });
  for (const width of [320, 390, 430, 980, 981, 1366]) {
    const mobile = width <= 980;
    await call('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile });
    for (const route of width === 390 ? ['/', '/ai-dlya-biznesa-brest/', '/kontakty/', '/blog/ii-v-breste-pervaya-zadacha/', '/blog/avtomatizaciya-dokumentooborota-brest/'] : ['/']) {
      await call('Page.navigate', { url: base + route });
      await evaluate('(async () => { while (document.readyState !== "complete") await new Promise(r => setTimeout(r, 50)); return true; })()');
      await settle();
      const name = route === '/' ? 'home' : route.split('/')[1];
      validate(await evaluate(metrics), mobile, `${width} ${route} top`);
      if (width === 390) await screenshot(`${name}-${width}-top`);
      for (const y of [650, 2200, 5000, 1800, 300, 0]) {
        await evaluate(`scrollTo({ top: ${y}, behavior: 'instant' })`);
        await settle();
        const value = await evaluate(metrics);
        validate(value, mobile, `${width} ${route} scroll ${y}`);
        if (width === 390 && y === 1800) await screenshot(`${name}-${width}-scroll`);
      }
      if (mobile) {
        await click('[data-menu-toggle]');
        const opened = await evaluate(metrics);
        validate(opened, true, `${width} ${route} menu`);
        if (opened.expanded !== 'true' || !opened.locked) throw new Error('Menu did not open');
        const menu = await evaluate('(() => { const e = document.querySelector("[data-mobile-menu]"); const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { visibility: s.visibility, opacity: Number(s.opacity), top: r.top, height: r.height, onTop: e.contains(document.elementFromPoint(30, 180)) }; })()');
        if (menu.visibility !== 'visible' || menu.opacity < 0.8 || menu.height < 400 || !menu.onTop) throw new Error('Menu is not visible: ' + JSON.stringify(menu));
        if (width === 390 && route === '/') await screenshot(`${name}-${width}-menu`);
        await click('[data-menu-toggle]');
        const closed = await evaluate(metrics);
        if (closed.expanded !== 'false' || closed.locked) throw new Error('Menu did not close');
      }
      if (route === '/' && width === 390) {
        await call('Input.synthesizeScrollGesture', { x: 195, y: 650, yDistance: -1400, speed: 1400, gestureSourceType: 'touch' });
        await settle();
        validate(await evaluate(metrics), true, 'Touch scroll');
        await evaluate('document.querySelector("#solutions").scrollIntoView()');
        await settle();
        validate(await evaluate(metrics), true, 'Anchor scroll');
        const anchor = await evaluate('({ top: document.querySelector("#solutions").getBoundingClientRect().top, height: document.querySelector(".site-header").getBoundingClientRect().height })');
        if (anchor.top < anchor.height - 1) throw new Error('Anchor hidden under header');
        const contact = await evaluate('document.querySelector("#contact")?.id || document.querySelector("#contacts")?.id');
        if (!contact) throw new Error('Contact section missing');
        await evaluate(`document.getElementById(${JSON.stringify(contact)}).scrollIntoView()`);
        await settle();
        const form = await evaluate('({ count: document.querySelectorAll("form").length, inputs: document.querySelectorAll("form input, form textarea").length })');
        if (!form.count || !form.inputs) throw new Error('Contact form missing');
        console.log('contact', JSON.stringify(form));
      }
      if (width === 1366) await screenshot('home-desktop');
      console.log('PASS', width, route, JSON.stringify(await evaluate(metrics)));
    }
  }
  console.log('browser errors:', JSON.stringify(errors));
  if (errors.length) process.exitCode = 1;
} finally {
  ws.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${tab.id}`);
}
