import http from 'node:http';
import fs from 'node:fs';

const zip = 'C:/Users/Admin/AppData/Local/Temp/vnedreno-seo-2026-12-17.zip';
const name = 'vnedreno-seo-2026-12-17.zip';
const port = Number(process.env.ZIP_PORT || 8791);
const size = fs.statSync(zip).size;

http
  .createServer((req, res) => {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Expose-Headers': 'Content-Length',
      'Access-Control-Allow-Private-Network': 'true',
      'Access-Control-Allow-Local-Network': 'true',
    };
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      res.end();
      return;
    }
    if (req.url.split('?')[0] !== '/' + name) {
      res.writeHead(404, cors);
      res.end('not found');
      return;
    }
    res.writeHead(200, { ...cors, 'Content-Type': 'application/zip', 'Content-Length': size });
    fs.createReadStream(zip).pipe(res);
  })
  .listen(port, '127.0.0.1', () => console.log('serving', size, 'on', port));
