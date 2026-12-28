import { execFileSync } from 'node:child_process';
import { pages } from '../src/pages.ts';
import { syncToR2 } from './r2.ts';

syncToR2(process.env, (args) => execFileSync('aws', args));
console.log(`Verified ${pages.length} error pages in R2.`);
