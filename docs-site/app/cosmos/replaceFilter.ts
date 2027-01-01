export function replaceFilter(topic: string, params: URLSearchParams) {
  const hash = "#" + topic + (params.size ? "?" + params : "");
  history.replaceState(history.state, "", hash);
  // replaceState skips hashchange. Sync with Guide without closing menus.
  window.dispatchEvent(new Event("cosmos:filter"));
}
