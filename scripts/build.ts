import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'rolldown';
import { pages } from '../src/pages.ts';
import { render } from '../src/render.ts';

async function script(input: string) {
  const { output } = await build({
    input,
    write: false,
    platform: 'browser',
    preserveEntrySignatures: false,
    output: { format: 'iife', minify: true },
  });
  return output[0].code;
}

const fontRoot = 'node_modules/@fontsource-variable/geist';
const assets = {
  css: readFileSync('src/style.css', 'utf8'),
  script: await script('src/browser.ts'),
  previewScript: await script('src/preview.ts'),
  font: readFileSync(`${fontRoot}/files/geist-latin-wght-normal.woff2`, 'base64'),
  license: readFileSync(`${fontRoot}/LICENSE`, 'utf8').trim(),
};
const check = process.argv.includes('--check');
for (const page of [...pages, undefined]) {
  const file = `${page?.id ?? 'index'}.html`;
  const html = render(assets, page).replace(/[ \t]+$/gm, '');
  if (check) {
    if (readFileSync(file, 'utf8') !== html) {
      console.error(`${file} is out of date. Run npm run build.`);
      process.exitCode = 1;
    }
  } else {
    writeFileSync(file, html);
    console.log(`${file} · ${Buffer.byteLength(html)} bytes`);
  }
}
