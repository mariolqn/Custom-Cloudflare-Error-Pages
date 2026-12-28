import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pages } from '../src/pages.ts';

// No SDK or package installation in the job with access to R2 credentials.
type Run = (args: string[]) => Buffer;

export function syncToR2(env: NodeJS.ProcessEnv, run: Run): void {
  const host = env.R2_ENDPOINT?.replace(/^https:\/\//, '').replace(/\/$/, '');
  const bucket = env.R2_BUCKET_NAME;
  if (!host || !/^[a-f0-9]{32}(\.(eu|us|fedramp))?\.r2\.cloudflarestorage\.com$/.test(host)) {
    throw Error('Invalid R2 endpoint');
  }
  if (!bucket || !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) {
    throw Error('Invalid R2 bucket name');
  }
  if (!env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) {
    throw Error('R2 access credentials are missing');
  }

  const options = ['--endpoint-url', `https://${host}`, '--region', 'auto', '--only-show-errors'];
  for (const { id } of pages) {
    const file = `${id}.html`;
    const key = `s3://${bucket}/${file}`;
    const expected = readFileSync(file);
    run([
      's3',
      'cp',
      file,
      key,
      '--content-type',
      'text/html; charset=utf-8',
      '--cache-control',
      'no-cache',
      ...options,
    ]);
    const uploaded = run(['s3', 'cp', key, '-', ...options]);
    if (!uploaded.equals(expected)) throw Error(`R2 verification failed for ${file}`);
  }
}

if (import.meta.main) {
  syncToR2(process.env, (args) => execFileSync('aws', args));
  console.log(`Verified ${pages.length} error pages in R2.`);
}
