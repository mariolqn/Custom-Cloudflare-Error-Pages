import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'scripts/**/*.ts'],
      reporter: ['text', 'text-summary', 'html', 'json', 'json-summary', 'lcovonly'],
      skipFull: false,
      thresholds: { perFile: true, lines: 100, branches: 100, statements: 100, functions: 100 },
    },
  },
});
