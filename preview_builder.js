"use strict";

function documentSource(html, css) {
  const safeCss = css.replace(/<\/style/gi, "");
  return '<!doctype html><meta charset="utf-8"><style>' + safeCss + "</style>" + html;
}

function initialize() {
  const $ = id => document.getElementById(id);
  const defaultHtml = "<h1>Hello world</h1>";
  const defaultCss = "body { font: 20px system-ui; padding: 2rem; }";

  function load(key, fallback) {
    try { return localStorage.getItem(key) || fallback; }
    catch { return fallback; }
  }

  function preview() {
    const html = $("html").value;
    const css = $("css").value;
    localStorage.setItem("ide-html", html);
    localStorage.setItem("ide-css", css);
    $("preview").srcdoc = documentSource(html, css);
  }

  $("html").value = load("ide-html", defaultHtml);
  $("css").value = load("ide-css", defaultCss);
  $("run").addEventListener("click", preview);
  const reset = $("reset-ide");
  if (reset) reset.addEventListener("click", () => {
    $("html").value = defaultHtml;
    $("css").value = defaultCss;
    preview();
  });
  preview();
}

if (typeof module !== "undefined") module.exports = { documentSource };
if (typeof document !== "undefined") initialize();
