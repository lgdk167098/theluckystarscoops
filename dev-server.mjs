import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, 'website');
const PORT = Number(process.env.PORT) || 3000;
const HOST = '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon'
};

const LIVERELOAD_SNIPPET = `
<script>
(() => {
  const es = new EventSource('/__livereload');
  es.addEventListener('css', () => {
    const links = document.querySelectorAll('link[rel="stylesheet"]');
    links.forEach(link => {
      const url = new URL(link.href, window.location.origin);
      if (url.origin === window.location.origin) {
        url.searchParams.set('_lr', String(Date.now()));
        link.href = url.toString();
      }
    });
  });
  es.addEventListener('reload', () => {
    window.location.reload();
  });
  es.onerror = () => {
    // Browser will automatically reconnect EventSource if server restarts
  };
})();
</script>
`;

const clients = new Set();

function broadcast(eventName, data = 'update') {
  const payload = `event: ${eventName}\ndata: ${data}\n\n`;
  for (const res of clients) {
    res.write(payload);
  }
}

let debounceTimer = null;
let pendingCssOnly = true;

fs.watch(ROOT_DIR, { recursive: true }, (_eventType, filename) => {
  if (!filename) return;
  const normalized = filename.replaceAll('\\', '/');
  if (normalized.startsWith('.') || normalized.endsWith('dev-server.mjs')) return;

  if (!normalized.endsWith('.css')) {
    pendingCssOnly = false;
  }

  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    const eventName = pendingCssOnly ? 'css' : 'reload';
    pendingCssOnly = true;
    broadcast(eventName, normalized);
  }, 80);
});

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);

  if (reqUrl.pathname === '/__livereload') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive'
    });
    res.write('retry: 500\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  let relPath = decodeURIComponent(reqUrl.pathname);
  if (relPath === '/') relPath = '/index.html';

  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(statErr?.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(statErr?.code === 'ENOENT' ? 'Not Found' : 'Internal Server Error');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    if (ext === '.html') {
      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Internal Server Error');
          return;
        }
        const html = content.toString('utf8');
        const injected = html.includes('</body>')
          ? html.replace('</body>', `${LIVERELOAD_SNIPPET}</body>`)
          : `${html}${LIVERELOAD_SNIPPET}`;
        res.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': 'no-store'
        });
        res.end(injected);
      });
      return;
    }

    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(Number(match[2]), stats.size - 1) : stats.size - 1;
        if (start <= end && start < stats.size) {
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${stats.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': contentType,
            'Cache-Control': 'no-store'
          });
          fs.createReadStream(filePath, { start, end }).pipe(res);
          return;
        }
      }
      res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
      res.end();
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Live preview server running at http://localhost:${PORT}`);
});
