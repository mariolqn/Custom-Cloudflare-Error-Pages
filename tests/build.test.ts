import { readFile } from 'node:fs/promises';
import { afterEach, expect, it, vi } from 'vitest';
import { pages } from '../src/pages.ts';

// Build the real assets into memory. Never rewrite the checkout during a test.
const outputs = vi.hoisted(() => new Map<string, string>());
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>();
  return {
    ...fs,
    writeFileSync: (file: string, html: string) => outputs.set(file, html),
    readFileSync: (file: string, encoding: BufferEncoding) =>
      outputs.get(file) ?? fs.readFileSync(file, encoding),
  };
});

const argv = process.argv;
const exitCode = process.exitCode;
afterEach(() => {
  process.argv = argv;
  process.exitCode = exitCode;
  outputs.clear();
  vi.restoreAllMocks();
  vi.resetModules();
});

it('rebuilds every HTML file byte-for-byte, including its embedded code and font', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  process.argv = [process.execPath, 'scripts/build.ts'];
  await import('../scripts/build.ts');
  expect(outputs.size).toBe(pages.length + 1);
  for (const id of [...pages.map((page) => page.id), 'index']) {
    const file = `${id}.html`;
    const expected = await readFile(file, 'utf8');
    expect(outputs.get(file) === expected, `Regenerate ${file} with npm run build`).toBe(true);
    expect(log).toHaveBeenCalledWith(`${file} · ${Buffer.byteLength(expected)} bytes`);
  }
});

it('flags only the stale file and leaves it untouched in check mode', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  outputs.set('429.html', 'stale');
  process.argv = [process.execPath, 'scripts/build.ts', '--check'];
  await import('../scripts/build.ts');
  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledExactlyOnceWith('429.html is out of date. Run npm run build.');
  expect([...outputs.entries()]).toEqual([['429.html', 'stale']]);
});
