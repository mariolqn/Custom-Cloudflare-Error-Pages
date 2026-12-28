# Custom Cloudflare Error Pages

Nine standalone HTML templates for Cloudflare errors, blocks and security checks. Each page embeds the typeface, CSS, illustration and browser code so visitors can read it even when your origin is down.

**[Open the preview](index.html)** after downloading this repository. Use **Page preview** to switch cases, or open a bookmarked case such as `index.html#429`. The moon and sun buttons switch themes. The preview uses sample request details and shows where Cloudflare will insert its widget.

![Server error page with retry and diagnostic controls, a server illustration, and a collapsed IP address](tests/baselines/500-light.png)

## Choose a template

Cloudflare lists seven [Error Page types](https://developers.cloudflare.com/rules/custom-errors/reference/error-page-types/). The last two files below are alternate designs for challenge flows. Keep `index.html` for local preview.

| Template                                         | Cloudflare setting or use             | Visitor action                                  |
| ------------------------------------------------ | ------------------------------------- | ----------------------------------------------- |
| [500.html](500.html)                             | 500 class errors                      | Retry the page or inspect the server diagnostic |
| [1000.html](1000.html)                           | 1000 class errors                     | Inspect the Cloudflare diagnostic               |
| [429.html](429.html)                             | Rate limiting block                   | Pause requests, then retry manually             |
| [waf.html](waf.html)                             | WAF block                             | Copy the Ray ID for the site owner              |
| [country-block.html](country-block.html)         | IP/Country block                      | Check the restriction and copy the Ray ID       |
| [country-challenge.html](country-challenge.html) | IP/Country challenge                  | Complete any prompts                            |
| [managed-challenge.html](managed-challenge.html) | Managed challenge / Under Attack Mode | Follow Cloudflare’s verification flow           |
| [challenge.html](challenge.html)                 | Interactive challenge variant         | Complete the check                              |
| [js-challenge.html](js-challenge.html)           | Non-interactive challenge variant     | Keep the page open during verification          |

## Publish to Cloudflare

1. Use a proxied domain on a [plan that supports Custom Errors](https://developers.cloudflare.com/rules/custom-errors/). Host each chosen template at its own public HTTPS URL, such as `https://errors.example.com/500.html`. The URL must return the complete HTML with a `200` response.
2. Open **Error Pages** for the zone or account. Choose **Edit** next to the matching type, select **Custom page**, enter its URL and confirm.
3. Preview it in the dashboard. Check the inserted diagnostic or challenge, then test the actual flow on a staging hostname.
4. After changing a file at the same URL, choose **Fetch custom page again**. Cloudflare keeps its own copy. A successful upload to R2 only updates the source file. See [Edit Error Pages](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/).

See the [publishing runbook](docs/publishing.md) for optional R2 sync, troubleshooting and rollback.

## Develop

The committed files work without a build step. To change them, use Node.js 24.15+ on the 24.x line or Node.js 26+ and npm.

```sh
npm ci --ignore-scripts
npm run dev
```

Open [the local preview](http://127.0.0.1:8080/). Run `npm run build` after edits and refresh. No environment variables or Cloudflare credentials are needed for development or tests.

| Change                                                      | Edit                                                                                                  |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Headlines, explanations, support guidance and token mapping | [src/pages.ts](src/pages.ts)                                                                          |
| Color, spacing, type and breakpoints                        | [src/style.css](src/style.css)                                                                        |
| Logo, icons and illustrations                               | [src/icons.ts](src/icons.ts) and [src/art/](src/art/)                                                 |
| Common HTML, controls and preview navigation                | [src/render.ts](src/render.ts), [src/browser.ts](src/browser.ts) and [src/preview.ts](src/preview.ts) |

```mermaid
flowchart LR
  A[Page definitions + CSS + SVG + scripts] --> B[npm run build]
  B --> C[Nine standalone templates]
  B --> D[Offline preview]
  C --> E[HTTPS host or R2]
  E -->|Fetch| F[Cloudflare Error Pages]
```

Run `npm run format` to format the sources and regenerate the HTML. Commit the sources, generated files and any reviewed screenshot changes together. The [design decision](docs/ADR-0001-standalone-pages.md) explains the token choices and privacy behavior. The embedded Geist font includes its SIL Open Font License in each file.

## Test

```sh
npx playwright install --only-shell chromium
npm test
```

For checks without a browser, run `npm run test:static`. Run `npm run coverage` for a report on every TypeScript file in `src/` and `scripts/`. CI requires 100% coverage of lines, statements, branches and functions in each file. See [TESTING.md](TESTING.md) for the browser suite and visual comparisons.
