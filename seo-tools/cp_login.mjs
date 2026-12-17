// Вход в cp.hoster.by через CDP-headless Chrome (порт 9334).
// Логин и пароль берутся только из переменных окружения и не пишутся на диск:
// CP_EMAIL='...' CP_PASS='...' node tools/cp_login.mjs

const PORT = Number(process.env.CDP_PORT || 9334);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const email = process.env.CP_EMAIL;
const password = process.env.CP_PASS;
if (!email) {
  console.error('CP_EMAIL не задан');
  process.exit(1);
}
if (!password) {
  console.error('CP_PASS не задан');
  process.exit(1);
}

async function pageTarget() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  return list.find((t) => t.type === 'page');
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

const page = await pageTarget();
const cdp = await connect(page.webSocketDebuggerUrl);
await cdp.call('Page.enable');
await cdp.call('Runtime.enable');
await cdp.call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

async function evalJs(expression) {
  const r = await cdp.call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600));
  return r.result.value;
}

await cdp.call('Page.navigate', { url: 'https://cp.hoster.by/auth' });
await sleep(4500);
await evalJs(`(() => { const b = document.querySelector('#accept'); if (b) b.click(); return 1; })()`);
const fill = (sel, val) => `(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
  if (!el) return 'no ' + ${JSON.stringify(sel)};
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, ${JSON.stringify(val)});
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return 'ok';
})()`;
console.log('email:', await evalJs(fill('#log1', email)));
console.log('password:', await evalJs(fill('#passw1', password)));
await sleep(400);
console.log('submit:', await evalJs(`(() => { const b = document.querySelector('#auth-form-login'); if (!b) return 'no btn'; b.click(); return 'clicked'; })()`));
await sleep(7000);
const state = await evalJs(`(() => ({
  href: location.href, title: document.title,
  inputs: [...document.querySelectorAll('input, button')].filter(e => e.offsetParent !== null).map(e => e.tagName + ':' + (e.type || '') + ':' + (e.name || e.id || '') + ':' + (e.placeholder || e.textContent.trim().slice(0, 30))).slice(0, 25),
  text: document.body.innerText.slice(0, 700)
}))()`);
console.log(JSON.stringify(state, null, 2));
cdp.close();
