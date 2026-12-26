# Browser HTML IDE

[![Tests](https://github.com/Ykpern/browser-html-ide/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/browser-html-ide/actions/workflows/tests.yml)

The browser playground makes a short markup and stylesheet experiment easy to preview and inspect. It includes simple static quality checks alongside the visual preview.

## How it works

The preview builder creates a rendered document from supplied HTML and CSS. The report counts markup elements, duplicate IDs and style blocks. The static audit checks a limited class of missing image alternative text and duplicate-ID warnings.

```mermaid
flowchart TD
    A["HTML and CSS editor text"]
    B["Build sandboxed preview document"]
    C["Inspect markup accessibility rules"]
    D["Preview and diagnostics report"]
    A --> B
    A --> C
    B --> D
    C --> D
    D --> E["Inspect or export JSON"]
```

The two branches use the same input. `accessibility_audit.js` contributes its own findings to the report assembled by `markup_report.js`, so the results can be inspected side by side.

## Getting started

**Requirements:** Node.js 22 and a modern browser. The repository has no third-party package installation step.

```sh
git clone https://github.com/Ykpern/browser-html-ide.git
cd browser-html-ide
```

Start the local preview server:

```sh
node preview_server.js 8000
```

Visit <http://127.0.0.1:8000>. Use the application controls or sample data as appropriate, select **Generate report** in the reporting panel and export the report as JSON. Generate a second report to inspect field-level changes.

The reporting function can also run directly against the fixture without a browser:

```sh
node -e "const {analyze}=require('./markup_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Input and sample results

`html` contains markup and `css` contains stylesheet text for the local preview.

| Field | Shape in the fixture |
| --- | --- |
| `html` | string |
| `css` | string |

The shipped input in `examples/scenario.json` is reproduced below.

```json
{
  "html": "<main><img src='x'><p id='a'>Hi</p><p id='a'>Again</p></main>",
  "css": "p{color:red}"
}
```

### What to look for in the report

The values below come from an actual local run of the shipped fixture. Arrays and long objects are summarized where necessary; the full command output contains every field. Timings, random IDs or platform-dependent measurements can vary.

| Result field | Meaning | Sample result |
| --- | --- | --- |
| `elementCount` | Detected markup elements | `4` |
| `duplicateIds` | Duplicate IDs in core report | `["a"]` |
| `engineeringAnalysis.warnings` | Static audit warning records | `[{"rule": "image-alt", "element": "img"}, {"rule": "duplicate-id", "id": "a", "count": 2}]` |

The `engineeringAnalysis` section comes from `accessibility_audit.js`. It uses the assumptions described in the implementation notes above.

### Experiment

Provide an image without alt text and duplicate element IDs; compare the diagnostics before and after fixing them.

## Repository map

| File or directory | Responsibility |
| --- | --- |
| [`preview_builder.js`](preview_builder.js) | Build sandboxed preview document. |
| [`markup_report.js`](markup_report.js) | Parse the current scenario and assemble the primary and independent reports. |
| [`accessibility_audit.js`](accessibility_audit.js) | Inspect markup accessibility rules. |
| [`examples/scenario.json`](examples/scenario.json) | Reproducible input used by the report and tests. |
| `index.html` / `style.css` | Browser interface and responsive styling. |
| `report_history.js` | Bounded in-memory report snapshots and field-level diff. |
| `preview_server.js` | Loopback preview with a static asset allowlist and health endpoint. |
| `test_*` | Standalone core tests plus scenario, analysis and integration verification. |
| `.github/workflows/tests.yml` | CI commands for the repository. |

## Preview and report history

The preview server binds to loopback and serves a fixed set of application files. `GET /api/health` provides a simple local health response. The application runs in the browser, where the reporter keeps a bounded history of up to ten snapshots in memory and computes added, removed or changed fields (including numeric deltas). The history is discarded on page reload.

## Tests

The scenario and `accessibility_audit.js` tests check sample-specific behavior, the merged report and preservation of the input. The report-controller test uses a minimal DOM adapter, while the preview-server test makes real loopback HTTP requests. Report-history tests verify snapshots and field differences.

A regression check from [`test_accessibility_audit.js`](test_accessibility_audit.js) pins the following sample expectations (excerpt):

```javascript
assert.ok(result.warnings.some(x=>x.rule==="image-alt"));
assert.ok(result.warnings.some(x=>x.rule==="duplicate-id"));
```

Run the same standalone test scripts configured in GitHub Actions:

```sh
node test_preview_builder.js
node test_markup_report.js
node test_ui.js
node test_accessibility_audit.js
node test_preview_server.js
node test_report_history.js
```

## Scope and trade-offs

Regex-based markup inspection is incomplete and is not an accessibility certification or full HTML validator. Untrusted markup should not be used as an isolated security test.
