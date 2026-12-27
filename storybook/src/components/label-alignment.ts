import "./label-alignment.css";

// WebKit on iOS can either round the baseline to a CSS pixel or split
// an extra pixel evenly above and below it. Both report the same user
// agent. Measure two system-font lines together before any labels mount.
function splitsLeading() {
  const probe = document.createElement("div");
  probe.style.cssText = "all:initial;position:fixed;inset:0 auto auto 0;visibility:hidden;pointer-events:none;white-space:nowrap";
  function marker(height: number) {
    const line = document.createElement("span");
    line.style.cssText = `display:inline-block;vertical-align:top;font:12px/${height}px system-ui`;
    const baseline = document.createElement("span");
    baseline.style.cssText = "display:inline-block;vertical-align:baseline;width:0;height:0";
    line.append("A", baseline);
    probe.append(line);
    return baseline;
  }

  const even = marker(16);
  const odd = marker(17);
  document.documentElement.append(probe);
  try {
    return odd.getBoundingClientRect().top - even.getBoundingClientRect().top === 0.5;
  } finally {
    probe.remove();
  }
}

if (typeof document !== "undefined" && "adoptedStyleSheets" in document &&
    CSS.supports("-webkit-touch-callout", "none") &&
    matchMedia("(pointer: coarse) and (min-resolution: 2dppx)").matches && splitsLeading()) {
  // Keep the server-rendered root untouched during hydration.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(":root { --cosmos-split-leading: 1; }");
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}
