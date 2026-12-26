# Browser HTML IDE

The browser playground makes a short markup and stylesheet experiment easy to preview and inspect. It includes simple static quality checks alongside the visual preview.

[![Tests](https://github.com/Ykpern/browser-html-ide/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/browser-html-ide/actions/workflows/tests.yml)

## Run the application

**Runtime:** Node.js 22 and a modern browser; no npm installation required.

```sh
git clone https://github.com/Ykpern/browser-html-ide.git
cd browser-html-ide
node preview_server.js 8000
```

Open <http://127.0.0.1:8000>, use the application controls and select **Generate report** in the reporting panel. For a direct terminal run of the sample:

```sh
node -e "const {analyze}=require('./markup_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Two detectable markup issues

The sample renders a main element, an image and two paragraphs sharing an ID. The audit flags missing alternative text and the duplicate ID, while the preview remains an editable HTML/CSS example.

- Detected markup elements: `4` (`elementCount`)
- Duplicate IDs in core report: `["a"]` (`duplicateIds`)
- Static audit warning records: `[{"rule": "image-alt", "element": "img"}, {"rule": "duplicate-id", "id": "a", "count": 2}]` (`engineeringAnalysis.warnings`)

Input from [`examples/scenario.json`](examples/scenario.json):

```json
{
  "html": "<main><img src='x'><p id='a'>Hi</p><p id='a'>Again</p></main>",
  "css": "p{color:red}"
}
```

`html` contains markup and `css` contains stylesheet text for the local preview.

## Try it yourself

Provide an image without alt text and duplicate element IDs; compare the diagnostics before and after fixing them.

## Static checks beside a sandboxed preview

The preview builder creates a rendered document from supplied HTML and CSS. The report counts markup elements, duplicate IDs and style blocks. The static audit checks a limited class of missing image alternative text and duplicate-ID warnings.

Preview rendering illustrates browser behavior; targeted markup inspection is a separate pass with limited rules. It cannot substitute for a full accessibility or security audit.

### Preview and markup accessibility audit

The preview builder renders the editor contents while the static audit independently inspects tags for a few accessibility and identity issues.

```mermaid
flowchart LR
    A["Editor HTML"] --> B["Construct preview document"]
    C["Editor CSS"] --> B
    B --> D["Render sandboxed browser preview"]
    A --> E["Extract opening tag patterns"]
    E --> F{"Image lacks alt attribute?"}
    F -->|Yes| G["Record image-alt warning"]
    F -->|No| H["Continue scan"]
    E --> I["Count ID attribute occurrences"]
    I --> J{"ID count greater than one?"}
    J -->|Yes| K["Record duplicate-ID warning"]
    J -->|No| L["No ID warning"]
    G --> M["Static markup diagnostics"]
    H --> M
    K --> M
    L --> M
```

## Implementation entry points

- [`preview_builder.js`](preview_builder.js) — Build sandboxed preview document. Code: `documentSource`, `initialize`, `load`, `preview`.
- [`markup_report.js`](markup_report.js) — Preview and diagnostics report (scenario orchestration). Code: `baseAnalyze`, `analyze`, `readData`.
- [`accessibility_audit.js`](accessibility_audit.js) — Inspect markup accessibility rules. Code: `inspect`.

## Report snapshots

Generate another report after editing a scenario. [`report_history.js`](report_history.js) compares changed, added and removed fields, including numeric deltas. Ten in-memory snapshots maximum; reload clears them. [`preview_server.js`](preview_server.js) serves [`index.html`](index.html), [`style.css`](style.css) and `GET /api/health`.

## What this prototype does not provide

Regex-based markup inspection is incomplete and is not an accessibility certification or full HTML validator. Untrusted markup should not be used as an isolated security test.

## Automated checks

Commands in [GitHub Actions](.github/workflows/tests.yml):

```sh
node test_preview_builder.js
node test_markup_report.js
node test_ui.js
node test_accessibility_audit.js
node test_preview_server.js
node test_report_history.js
```

[`test_accessibility_audit.js`](test_accessibility_audit.js) checks the sample invariants, including:

```javascript
assert.ok(result.warnings.some(x=>x.rule==="image-alt"));
assert.ok(result.warnings.some(x=>x.rule==="duplicate-id"));
```
