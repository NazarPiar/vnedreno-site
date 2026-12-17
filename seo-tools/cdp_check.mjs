// Проверка гидрации островов локального зеркала через CDP headless Chrome.
const port = process.env.CDP_PORT || 9333;

async function newTab(url) {
  const res = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, {
    method: 'PUT',
  });
  return res.json();
}

function connect(wsUrl, errors) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    ws.addEventListener('open', () => resolve({ call, close: () => ws.close() }));
    ws.addEventListener('error', reject);
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (!msg.id) {
        if (msg.method === 'Runtime.exceptionThrown') {
          errors.push('EXC ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text).slice(0, 300));
        } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
          errors.push('LOG ' + msg.params.entry.text.slice(0, 300));
        } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
          errors.push('CONSOLE ' + msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
        }
        return;
      }
      if (pending.has(msg.id)) {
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const tab = await newTab('about:blank');
  const errors = [];
  const cdp = await connect(tab.webSocketDebuggerUrl, errors);
  await cdp.call('Page.enable');
  await cdp.call('Runtime.enable');
  await cdp.call('Log.enable');
  await cdp.call('Emulation.setDeviceMetricsOverride', {
    width: Number(process.env.VIEW_W || 1280),
    height: Number(process.env.VIEW_H || 900),
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.call('Page.navigate', { url: process.env.TEST_URL || 'http://127.0.0.1:8099/' });
  await sleep(3500);

  const evalJs = async (expression) => {
    const r = await cdp.call('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };

  // прокрутить к solutions, чтобы сработал client:visible
  const scroll = await evalJs(`(async () => {
    document.querySelector('#solutions').scrollIntoView();
    window.dispatchEvent(new Event('scroll'));
    await new Promise(r => setTimeout(r, 1500));
    const isl = document.querySelector('astro-island[component-url*="Solutions"]');
    return { innerHeight: window.innerHeight, scrollY: window.scrollY, ssr: isl.hasAttribute('ssr'), tpl: !!isl.querySelector('template') };
  })()`);
  console.log('scroll/hydration:', JSON.stringify(scroll));

  const result = await evalJs(`(async () => {
    const sec = document.querySelector('section.solutions');
    const out = [];
    const btns = [...sec.querySelectorAll('button')];
    for (const b of btns) {
      const label = b.textContent.trim().slice(0, 26);
      b.click();
      await new Promise(r => setTimeout(r, 250));
      const card = sec.querySelector('.sol-card');
      out.push({ label, links: card ? [...card.querySelectorAll('a')].map(a => a.getAttribute('href') + ' | ' + a.textContent.trim()) : null });
    }
    return out;
  })()`);
  console.log('solutions tabs:');
  for (const row of result) console.log(' ', JSON.stringify(row));

  // клик по «Подробнее об услуге» на первом слайде и проверка перехода
  const href = await evalJs(`(() => {
    const sec = document.querySelector('section.solutions');
    sec.querySelectorAll('button')[0].click();
    return new Promise(res => setTimeout(() => {
      const a = [...sec.querySelectorAll('.sol-card a')].find(x => x.textContent.includes('Подробнее'));
      const h = a ? a.getAttribute('href') : null;
      if (a) a.click();
      res(h);
    }, 250));
  })()`);
  await sleep(2500);
  const landed = await evalJs(`({ loc: location.pathname, h1: document.querySelector('h1')?.textContent.slice(0, 60), title: document.title })`);
  console.log('click more:', JSON.stringify({ href, ...landed }));

  // городские ссылки на главной
  await cdp.call('Page.navigate', { url: 'http://127.0.0.1:8099/' });
  await sleep(2000);
  const geo = await evalJs(`(() => {
    const sec = document.querySelector('section.brest');
    return [...sec.querySelectorAll('a')].map(a => a.getAttribute('href') + ' | ' + a.textContent.trim());
  })()`);
  console.log('brest links:', JSON.stringify(geo));

  await evalJs(`(async () => {
    const target = ${JSON.stringify(process.env.SHOT_TARGET || '#solutions')};
    document.querySelector(target).scrollIntoView();
    await new Promise(r => setTimeout(r, 1500));
    if (target === '#solutions') {
      const card = document.querySelector('.sol-card');
      if (card) card.scrollIntoView({ block: 'center' });
    } else {
      const lede = [...document.querySelectorAll('.brest p')].find(p => p.textContent.includes('Города на карте'));
      if (lede) lede.scrollIntoView({ block: 'center' });
    }
    await new Promise(r => setTimeout(r, 500));
  })()`);
  const shot = await cdp.call('Page.captureScreenshot', { format: 'png' });
  const fs = await import('node:fs');
  fs.writeFileSync(process.env.SHOT || 'home-check.png', Buffer.from(shot.data, 'base64'));

  console.log('errors:', JSON.stringify(errors));
  cdp.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
