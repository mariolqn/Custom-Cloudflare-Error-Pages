import eslint from '@eslint/js';
import ts from 'typescript-eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig(
  {
    ignores: [
      'coverage/**',
      'dist/**',
      'test-output/**',
      'test-results/**',
      'playwright-report/**',
    ],
  },
  eslint.configs.recommended,
  ts.configs.recommended,
);
