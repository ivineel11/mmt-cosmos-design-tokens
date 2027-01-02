// Client-side fixture for the disposable baggage pilot. No booking is changed.
let attempts = 0;

export async function saveBaggage(travellers: readonly string[]) {
  const submitted = [...travellers];
  const attempt = ++attempts;
  window.dispatchEvent(new CustomEvent("baggage-save", { detail: submitted }));
  await new Promise((resolve) => setTimeout(resolve, 700));
  if (attempt === 1) throw new Error("Could not save baggage.");
  return submitted;
}
