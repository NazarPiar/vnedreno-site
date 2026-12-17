import fs from 'node:fs';
const zip = 'C:/Users/Admin/AppData/Local/Temp/vnedreno-seo-2026-12-17.zip';
const b64 = fs.readFileSync(zip).toString('base64');
const expr = `(async () => {
  try {
    const csrf = localStorage.getItem('isp_csrf_token');
    const b64 = '${b64}';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: 'application/zip' });
    const fd = new FormData();
    fd.append('mgrname', 'ispmgr');
    fd.append('saveasnew', '');
    fd.append('type', 'data');
    fd.append('plid', '/www/vnedreno.by');
    fd.append('name', '');
    fd.append('filename', new File([blob], 'vnedreno-seo-2026-12-17.zip', { type: 'application/zip' }));
    const up = await fetch('/mancgi/upload', { method: 'POST', headers: { 'CSRF-TOKEN': csrf }, body: fd, credentials: 'include' });
    const t = await up.text();
    return JSON.stringify({ step: 'upload', blobSize: blob.size, status: up.status, body: t.slice(0, 2000) });
  } catch (e) {
    return JSON.stringify({ error: String(e) });
  }
})()`;
fs.writeFileSync('tmp/upload_expr.js', expr);
console.log('expr bytes', expr.length);
