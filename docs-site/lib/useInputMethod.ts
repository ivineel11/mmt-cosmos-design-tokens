import { useLayoutEffect, useRef } from "react";

/** Shortcuts can start on the document before focus enters the page. */
export function useInputMethod<T extends HTMLElement = HTMLDivElement>() {
  const surface = useRef<T>(null);
  useLayoutEffect(() => {
    const element = surface.current!;
    function keyboard() {
      if (!element.dataset.input) element.dataset.input = "keyboard";
    }
    function pointer() {
      delete element.dataset.input;
    }
    window.addEventListener("keydown", keyboard, true);
    window.addEventListener("pointerdown", pointer, true);
    return () => {
      window.removeEventListener("keydown", keyboard, true);
      window.removeEventListener("pointerdown", pointer, true);
    };
  }, []);
  return surface;
}
