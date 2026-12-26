# Browser HTML IDE

A browser HTML/CSS editor with a sandboxed live preview and local drafts.

## Overview

The preview uses an iframe sandbox with scripts disabled. It is a lightweight HTML/CSS playground, not a general-purpose runtime.

## Architecture

The frontend consists of semantic HTML, responsive CSS, and a JavaScript model. Pure state-management or validation functions are exported for automated tests. Browser event handlers interact directly with the rendered interface.

## Getting started

From the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 in a modern browser. The app does not require npm dependencies.

## Project layout

| File | Purpose |
|---|---|
| index.html | Application layout |
| style.css | Responsive styling |
| preview_builder.js | Core logic and interface handlers |
| test_preview_builder.js | Automated model tests |

## Testing

```sh
node test_preview_builder.js
```

The test suite validates the core domain logic independently of the browser. Browser interaction requires manual smoke testing.

## Limitations and extensions

The preview uses an iframe sandbox with scripts disabled. It is a lightweight HTML/CSS playground, not a general-purpose runtime. Potential extensions include improved accessibility, end-to-end browser tests and a production backend when relevant.

## Advanced reporting dashboard

Inspect HTML/CSS markup for element distribution, duplicate IDs and basic accessibility flags. The report does not execute user scripts.

The additional report panel reads the application's current local state, processes it through an independent data analysis module, and offers an explicit JSON export. No external network requests are required by this feature.

Run both test suites:

    node test_preview_builder.js
    node test_markup_report.js

The advanced logic lives in markup_report.js, the reproducible input in examples/scenario.json, and the independent verification in test_markup_report.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.

## Domain-specific architecture

**Static markup accessibility inventory and duplicate ID reporting.** The independent `accessibility_audit.js` analysis runs on the browser's current state and on the sample fixture, with results included under `engineeringAnalysis` in the reporting panel. No external services or dependencies are needed.

| Module | Responsibility |
|---|---|
| `preview_builder.js` | Domain model and interactive application |
| `markup_report.js` | JSON reporting and export orchestration |
| `accessibility_audit.js` | Static markup accessibility inventory and duplicate ID reporting |
| `test_preview_builder.js`, `test_markup_report.js` | Core and report checks |
| `test_accessibility_audit.js` | Domain behavior, integration and input immutability |
| `test_ui.js` | Browser report-controller verification |

Run the new analysis suite with `node test_accessibility_audit.js`. The report panel exercises the same function directly in the browser.

## Local preview and report comparisons

Run `node preview_server.js 8000` and open http://127.0.0.1:8000. The loopback preview server serves an explicit asset allowlist and a health endpoint; it does not expose the repository directory. Report generation also maintains an in-memory, bounded history in `report_history.js`. Generate two reports to inspect added, removed and changed fields, including numerical deltas. The history is discarded on reload. `test_preview_server.js` exercises real HTTP requests and `test_report_history.js` verifies snapshot and diff behavior.
