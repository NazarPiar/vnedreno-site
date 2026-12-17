const code = process.env.CP_CODE;
if (!/^\d{5}$/.test(code || '')) throw new Error('CP_CODE must contain five digits');
const tabs = await (await fetch('http://127.0.0.1:9334/json/list')).json();
const tab = tabs.find(t => t.type === 'page' && t.url.includes('cp.hoster.by/auth/step/2'));
if (!tab) throw new Error('Confirmation page not found');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener('message', ({ data }) => {
  const result = JSON.parse(data);
  const callback = pending.get(result.id);
  if (callback) { pending.delete(result.id); result.error ? callback.reject(new Error(JSON.stringify(result.error))) : callback.resolve(result.result); }
});
await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
function call(method, params = {}) {
  return new Promise((resolve, reject) => { const next = ++id; pending.set(next, { resolve, reject }); ws.send(JSON.stringify({ id: next, method, params })); });
}
try {
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Runtime.evaluate', { expression: 'document.querySelector("#code-0").focus()' });
  for (const digit of code) {
    const key = { key: digit, code: 'Digit' + digit, windowsVirtualKeyCode: 48 + Number(digit), nativeVirtualKeyCode: 48 + Number(digit) };
    await call('Input.dispatchKeyEvent', { type: 'keyDown', ...key, text: digit, unmodifiedText: digit });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
  }
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 250));
    const result = await call('Runtime.evaluate', { expression: '({ href: location.href, text: document.body.innerText.slice(0, 650) })', returnByValue: true });
    if (result.result?.value && (!result.result.value.href.includes('/auth/step/2') || /неверн|ошиб|ист[её]к/i.test(result.result.value.text))) { console.log(JSON.stringify(result.result.value)); break; }
    if (i === 29) console.log(JSON.stringify(result.result?.value));
  }
} finally { ws.close(); }
