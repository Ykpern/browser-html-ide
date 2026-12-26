const assert = require("node:assert/strict");
const fs = require("node:fs");
const { documentSource } = require("./preview_builder.js");
const result = documentSource("<p>Hi</p>", "p{color:red}");
assert.ok(result.includes("<p>Hi</p>"));
assert.ok(result.includes("<style>p{color:red}</style>"));
assert.ok(!documentSource("", "</style><script>").includes("</style><script>"));
assert.match(fs.readFileSync("index.html","utf8"), /<iframe[^>]*\bsandbox\b/);
console.log("Preview model tests passed");
