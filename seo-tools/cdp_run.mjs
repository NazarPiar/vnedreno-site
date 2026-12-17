// Мини-раннер CDP: node tools/cdp_run.mjs goto:<url> | eval:<файл с выражением> [порт]
import fs from 'node:fs';

const PORT = Number(process.env.CDP_PORT || 9334);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageTarget() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = list.find((t) => t.type === 'page' && (!process.env.CDP_TARGET || t.url.includes(process.env.CDP_TARGET)));
  if (!page) throw new Error('no page target');
  return page;
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    ws.addEventListener('open', () => resolve({ call, close: () => ws.close() }));
    ws.addEventListener('error', reject);
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(JSON.stringify(msg.error)));
        else res(msg.result);
      }
    });
    function call(method, params = {}) {
      return new Promise((res, rej) => {
        const myId = ++id;
        pending.set(myId, { res, rej });
        ws.send(JSON.stringify({ id: myId, method, params }));
      });
    }
  });
}

const arg = process.argv[2] || '';
const page = await pageTarget();
const cdp = await connect(page.webSocketDebuggerUrl);
await cdp.call('Page.enable');
await cdp.call('Runtime.enable');
await cdp.call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

if (arg.startsWith('goto:')) {
  await cdp.call('Page.navigate', { url: arg.slice(5) });
  await sleep(Number(process.argv[3] || 4000));
  const r = await cdp.call('Runtime.evaluate', { expression: '({href: location.href, title: document.title})', returnByValue: true });
  console.log(JSON.stringify(r.result.value));
} else if (arg.startsWith('eval:')) {
  const expr = fs.readFileSync(arg.slice(5), 'utf8');
  const r = await cdp.call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) {
    console.error('EXC', JSON.stringify(r.exceptionDetails).slice(0, 800));
    process.exitCode = 1;
  } else {
    console.log(typeof r.result.value === 'string' ? r.result.value : JSON.stringify(r.result.value, null, 2));
  }
} else if (arg.startsWith('clickpoint:')) {
  const expression = fs.readFileSync(arg.slice(11), 'utf8');
  const result = await cdp.call('Runtime.evaluate', { expression, returnByValue: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  await cdp.call('Input.dispatchMouseEvent', { type: 'mousePressed', ...result.result.value, button: 'left', clickCount: 1 });
  await cdp.call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...result.result.value, button: 'left', clickCount: 1 });
  await sleep(800);
  console.log('clicked');
} else if (arg.startsWith('clicktext:')) {
  const text = arg.slice(10);
  const result = await cdp.call('Runtime.evaluate', { expression: `(() => {
    const elements = [...document.querySelectorAll('button,a,span,label')].filter(e => e.textContent.trim() === ${JSON.stringify(text)} && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0);
    const element = elements.find(e => e.tagName === 'BUTTON' || e.tagName === 'A') || elements[0];
    if (!element) throw new Error('Control not found');
    element.scrollIntoView({ block: 'center' });
    const r = element.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`, returnByValue: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  await cdp.call('Input.dispatchMouseEvent', { type: 'mousePressed', ...result.result.value, button: 'left', clickCount: 1 });
  await cdp.call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...result.result.value, button: 'left', clickCount: 1 });
  await sleep(800);
  console.log('clicked', text);
} else if (arg.startsWith('shot:')) {
  const result = await cdp.call('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(arg.slice(5), Buffer.from(result.data, 'base64'));
  console.log(arg.slice(5));
} else if (arg === 'url') {
  const r = await cdp.call('Runtime.evaluate', { expression: '({href: location.href, title: document.title, h: window.innerHeight})', returnByValue: true });
  console.log(JSON.stringify(r.result.value));
}
cdp.close();
