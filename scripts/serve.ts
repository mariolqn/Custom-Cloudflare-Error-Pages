import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pages } from '../src/pages.ts';

// Serve an explicit list so the preview can never expose .git or workspace secrets.
const files = new Map<string, string>([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ...pages.map(({ id }) => [`/${id}.html`, `${id}.html`] as const),
]);

const port = Number(process.argv[2] ?? '8080');
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid port');

createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const [path] = request.url?.split('?', 1) ?? [];
  const file = files.get(path ?? '');
  if (!file) {
    response.writeHead(404).end();
    return;
  }

  try {
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': body.byteLength,
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(500).end('Run npm run build to regenerate the pages.');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Preview available at http://127.0.0.1:${port}/`);
});
