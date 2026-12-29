export function ink(hex: string) {
  // Alpha primitives are drawn over a light checkerboard.
  if (hex.length > 7) return "var(--color-neutral-950)";
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = r * 0.2126 + g * 0.7152 + b * 0.0722;
  // Neutral 950 is near-black. Keep it when it passes, and use black
  // for the narrow band where neither end of the ramp reaches 4.5:1.
  const neutral950 = ((10 / 255 + 0.055) / 1.055) ** 2.4;
  if ((luminance + 0.05) / (neutral950 + 0.05) >= 4.5)
    return "var(--color-neutral-950)";
  if (1.05 / (luminance + 0.05) >= 4.5) return "var(--color-neutral-0)";
  return "black";
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  // A keyboard jump should reveal its focus ring in the same frame.
  const instant =
    el.closest('[data-input="keyboard"]') ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.focus({ preventScroll: true });
  el.scrollIntoView({
    behavior: instant ? "instant" : "smooth",
    block: "start",
  });
}
