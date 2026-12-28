import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { syncToR2 } from '../scripts/sync-r2.ts';
import { pages } from '../src/pages.ts';

const host = `${'a'.repeat(32)}.eu.r2.cloudflarestorage.com`;
const env = {
  R2_ENDPOINT: host,
  R2_BUCKET_NAME: 'example-templates',
  AWS_ACCESS_KEY_ID: 'test',
  AWS_SECRET_ACCESS_KEY: 'test',
};

it('uploads and verifies every deployable file without shipping index.html', () => {
  const objects = new Map<string, Buffer>();
  syncToR2(env, (args) => {
    const [service, operation, source, target] = args;
    expect([service, operation]).toEqual(['s3', 'cp']);
    expect(args).toContain(`https://${host}`);
    if (target === '-') return objects.get(source!)!;
    expect(args).toContain('text/html; charset=utf-8');
    objects.set(target!, readFileSync(source!));
    return Buffer.alloc(0);
  });
  expect([...objects.keys()]).toEqual(pages.map((p) => `s3://example-templates/${p.id}.html`));
});

it.each([
  { R2_ENDPOINT: '' },
  { R2_ENDPOINT: 'untrusted.example' },
  { R2_ENDPOINT: `${host}.example` },
  { R2_BUCKET_NAME: 'bad/bucket' },
  { AWS_ACCESS_KEY_ID: '' },
  { AWS_SECRET_ACCESS_KEY: '' },
])('rejects invalid config before the first upload', (override) => {
  const run = vi.fn();
  expect(() => syncToR2({ ...env, ...override }, run)).toThrow();
  expect(run).not.toHaveBeenCalled();
});

it('stops on the first mismatched object', () => {
  const run = vi.fn(() => Buffer.from('stale'));
  expect(() => syncToR2({ ...env, R2_ENDPOINT: `https://${host}/` }, run)).toThrow(
    'verification failed',
  );
  expect(run).toHaveBeenCalledTimes(2);
});
