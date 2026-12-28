# ADR 0001 — Standalone delivery

The origin may be unavailable when a visitor needs an error page. A TypeScript renderer produces one complete file per Cloudflare setting, with a shared stylesheet, original SVG artwork, embedded Latin Geist font and a small inline script. The root filenames stay stable for existing hosted URLs. The tradeoff is duplicated bytes in generated files. The build check compares them with the current sources.

## Cloudflare contract

- The [Error Pages guide](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/) requires an HTML head, a maximum size of 1,500,000 bytes and no referrer meta tag. The project budget is 90,000 bytes per deployed page.
- The [error token reference](https://developers.cloudflare.com/rules/custom-errors/reference/error-tokens/) specifies `::CLOUDFLARE_ERROR_500S_BOX::` and `::CLOUDFLARE_ERROR_1000S_BOX::` for their respective classes. A rate-limit response has its own template. A 1xxx error can involve configuration, security or an origin issue, so the page avoids guessing a DNS cause.
- The general reference lists legacy challenge placeholders. The more specific [Challenge Pages guide](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/additional-configuration/) recommends exactly one `::CF_WIDGET_BOX::` for new templates. All four variants leave verification to Cloudflare. They omit custom CSP and referrer metadata and reserve space for the injected check.
- Other templates authorize their inline script with a build-time CSP hash. Any script changes require regeneration. The page remains readable if scripts cannot run.

## Visitor behavior

The page uses the browser’s hostname as text. The 5xx badge uses the actual response status when available. Retry performs an explicit GET so it cannot silently repeat a form submission. Blocked requests offer the Ray ID instead of a retry loop.

The IP address and regional details are hidden behind a native disclosure. They still exist in the HTML delivered to the visitor. The clipboard control copies only the Ray ID. The only persistent browser value written by these templates is a manually chosen theme under `cf-error-pages:theme`. If storage is blocked, the switch still works on the current page.

The disclosure closes when the visitor presses Escape inside it or leaves the page. The preview also hides those details when switching cases. In the page picker, arrow keys move between cases, Home and End jump to the first and last options, and Escape returns focus to the trigger.

Rolldown bundles the page script and the gallery separately. Only the gallery contains the page picker. The local gallery uses illustrative values and allows switching cases by URL fragment. Opening an unresolved template directly with JavaScript enabled shows **Template preview**. Only Cloudflare substitutes live data or runs a real challenge.
