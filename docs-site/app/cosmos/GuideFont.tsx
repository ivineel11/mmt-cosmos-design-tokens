"use client";

import { useEffect } from "react";

export function GuideFont() {
  useEffect(() => {
    // Keep first paint independent of the embedded font stylesheet.
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = "/fonts/timeless.css";
    document.head.appendChild(sheet);
    return () => sheet.remove();
  }, []);
  return null;
}
