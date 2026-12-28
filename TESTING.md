# Testing

Use Node.js 24.15+ on the 24.x line or Node.js 26+. All commands run from the repository root. No live Cloudflare zone, credentials or external testing service is needed.

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium firefox webkit
npm run test:static
npm run test:cross-browser
```

On a fresh Linux runner add `--with-deps` to the Playwright install command. The suite starts a loopback server on port 4183 and closes it on exit. Port 8080 is reserved for manual previews.

| Command                                           | What it checks                                                                   |
| ------------------------------------------------- | -------------------------------------------------------------------------------- |
| `npm test` or `./run-tests.sh`                    | All static checks and Chromium                                                   |
| `npm run test:static` or `./run-tests.sh --quick` | Build freshness, strict TypeScript, ESLint, Prettier, HTML validation and Vitest |
| `npm run coverage` or `npm run test:unit`         | Template contracts, browser logic, build, preview server and simulated R2 sync   |
| `npm run test:cross-browser`                      | Chromium, Firefox and WebKit                                                     |
| `npm run test:accessibility`                      | axe WCAG A/AA checks on every page in both themes and the preview menu           |
| `npm run test:visual`                             | Chromium comparisons against the reviewed [screenshots](tests/baselines/)        |
| `npm run test:performance`                        | Per-template byte budget and external dependencies                               |
| `npm run test:security`                           | Template policy and R2 validation checks                                         |

## Coverage

Vitest uses V8 to measure **every TypeScript file in `src/` and `scripts/`**. Each file must cover 100% of its statements, lines, branches and functions. This includes both browser modules, the renderer and artwork, and each command-line entry point. Tests run browser code against the generated markup in isolated jsdom windows. They exercise build output in memory, capture the HTTP request handler and replace the AWS CLI with a local stand-in.

Open `coverage/index.html` for the per-file report. CI shows totals in the job summary and includes JSON and LCOV reports in its artifacts. The percentage measures TypeScript execution. Playwright separately checks the bundled HTML, CSS and SVG in real browser engines. Run `npx playwright show-report` after browser tests.

## What the browser tests simulate

The [edge fixture](tests/browser/edge.ts) substitutes a sample Ray ID, long IPv6 address and regional code. For a challenge it serves a local script from a simulated challenge path. This inserts a 300 × 65 frame. For errors it inserts diagnostic markup and returns a corresponding HTTP status. Tests also load the raw files directly.

The suite checks reflow down to 320px, keyboard access, both themes, storage and clipboard denial, offline behavior, disabled JavaScript and explicit retries. The fixture checks the integration point. Real verification, dashboard fetching and response headers still require the [staging checks](docs/publishing.md#verify-a-change).

## Updating an intentional visual change

1. Run `npm run format` to regenerate the templates from formatted sources.
2. Inspect the preview on desktop and mobile, including dark mode, the expanded details and keyboard focus.
3. Run `npm run test:visual -- --update-snapshots`. Inspect every changed PNG in `tests/baselines/`. The mobile references under `linux/` account for font rendering differences on the CI runner. When updating from another platform, also review the Linux images in the Playwright report before replacing those references.
4. Run `npm test` again without update flags. Commit reviewed baselines with the change.

## Continuous integration

The [shared checks](.github/workflows/comprehensive-testing.yml) run the same static checks and browser suite, audit the lockfile, scan with Gitleaks and CodeQL, and produce a CycloneDX dependency inventory. Test reports and the inventory are available as the `test-results` artifact for seven days. The [R2 workflow](.github/workflows/sync-to-r2.yml) can publish only after the suite succeeds on `main`.
