import { readFile } from 'node:fs/promises';
import { IncomingMessage, ServerResponse, type RequestListener } from 'node:http';
import { Socket } from 'node:net';
import { afterEach, expect, it, vi } from 'vitest';

// Capture the Node handler without binding a port. Playwright exercises real HTTP.
const server = vi.hoisted(() => {
  const listen = vi.fn((_port: number, _host: string, ready: () => void) => ready());
  const create = vi.fn<(handler: RequestListener) => { listen: typeof listen }>(() => ({ listen }));
  return { create, listen };
});
vi.mock('node:http', async (original) => ({
  ...(await original<typeof import('node:http')>()),
  createServer: server.create,
}));
vi.mock('node:fs/promises', async (original) => {
  const fs = await original<typeof import('node:fs/promises')>();
  return { ...fs, readFile: vi.fn(fs.readFile) };
});

const argv = process.argv;
afterEach(() => {
  process.argv = argv;
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.resetModules();
});

async function start(...args: string[]) {
  process.argv = [process.execPath, 'scripts/serve.ts', ...args];
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  await import('../scripts/serve.ts');
  return log;
}

async function request(method: string, path?: string) {
  const [handler] = server.create.mock.calls[0]!;
  const req = new IncomingMessage(new Socket());
  req.method = method;
  req.url = path;
  const response = new ServerResponse(req);
  const end = vi.spyOn(response, 'end');
  await handler(req, response);
  expect(response.writableEnded).toBe(true);
  return { response, end };
}

it('binds only the loopback interface and serves the preview without caching', async () => {
  const log = await start();
  expect(server.listen).toHaveBeenCalledWith(8080, '127.0.0.1', expect.any(Function));
  expect(log).toHaveBeenCalledWith('Preview available at http://127.0.0.1:8080/');
  const { response, end } = await request('GET', '/?case=challenge');
  expect(response.statusCode).toBe(200);
  expect(response.getHeader('Cache-Control')).toBe('no-store');
  expect(response.getHeader('X-Frame-Options')).toBe('DENY');
  expect(response.getHeader('X-Content-Type-Options')).toBe('nosniff');
  expect(end).toHaveBeenCalledWith(await readFile('index.html'));
});

it('accepts a custom port and responds to HEAD without a body', async () => {
  await start('8181');
  expect(server.listen).toHaveBeenCalledWith(8181, '127.0.0.1', expect.any(Function));
  const { response, end } = await request('HEAD', '/500.html');
  expect(response.statusCode).toBe(200);
  expect(end).toHaveBeenCalledExactlyOnceWith(undefined);
});

it.each(['0', '65536', '4.3', 'abc'])('rejects invalid port %s before listening', async (port) => {
  await expect(start(port)).rejects.toThrow('Invalid port');
  expect(server.listen).not.toHaveBeenCalled();
});

it('rejects unknown, missing and unsafe routes without reading the disk', async () => {
  await start();
  for (const path of [undefined, '/..%2F.env', '/src/pages.ts', '/.git/config', '//500.html']) {
    const { response } = await request('GET', path);
    expect(response.statusCode).toBe(404);
  }
  expect((await request('POST', '/')).response.statusCode).toBe(405);
  expect(readFile).not.toHaveBeenCalled();
});

it('reports missing output without exposing local error details', async () => {
  await start();
  vi.mocked(readFile).mockRejectedValueOnce(Error('private file path'));
  const { response, end } = await request('GET', '/500.html');
  expect(response.statusCode).toBe(500);
  expect(end).toHaveBeenCalledWith('Run npm run build to regenerate the pages.');
});
