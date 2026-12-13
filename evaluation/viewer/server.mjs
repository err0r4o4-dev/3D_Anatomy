// Minimal local static server for the evaluation viewer (127.0.0.1 only, read-only).
// Usage: node evaluation/viewer/server.mjs <port> name=path/to/model.glb [name2=path2.glb ...]
// Serves: /            -> index.html
//         /three/...   -> node_modules/three/...
//         /models/<name>.glb -> the mapped file (only explicitly mapped files are served)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [portArg, ...mappings] = process.argv.slice(2);
const port = Number(portArg ?? 5178);
const models = new Map(
  mappings.map((m) => {
    const [name, file] = m.split('=');
    if (!name || !file || !fs.existsSync(file)) throw new Error(`Bad mapping or missing file: ${m}`);
    return [name, path.resolve(file)];
  }),
);
const threeRoot = path.join(here, 'node_modules', 'three');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };

function send(res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return res.writeHead(404).end('not found');
    res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream', 'content-length': st.size });
    fs.createReadStream(file).pipe(res);
  });
}

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (url === '/' || url === '/index.html') return send(res, path.join(here, 'index.html'));
    if (url.startsWith('/three/')) {
      const file = path.resolve(threeRoot, '.' + url.slice('/three'.length));
      if (!file.startsWith(threeRoot + path.sep)) return res.writeHead(403).end();
      return send(res, file);
    }
    const m = url.match(/^\/models\/([\w-]+)\.glb$/);
    if (m && models.has(m[1])) return send(res, models.get(m[1]));
    res.writeHead(404).end('not found');
  })
  .listen(port, '127.0.0.1', () => console.log(`viewer: http://127.0.0.1:${port}/  models: ${[...models.keys()].join(', ')}`));
