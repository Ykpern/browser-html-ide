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
| app.js | Core logic and interface handlers |
| test_app.js | Automated model tests |

## Testing

```sh
node test_app.js
```

The test suite validates the core domain logic independently of the browser. Browser interaction requires manual smoke testing.

## Limitations and extensions

The preview uses an iframe sandbox with scripts disabled. It is a lightweight HTML/CSS playground, not a general-purpose runtime. Potential extensions include improved accessibility, end-to-end browser tests and a production backend when relevant.
