import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function mount(
  el: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  let still = true;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: true,
  });
  const view = renderer.domElement;
  const buttons = Array.from(el.querySelectorAll("button"));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2200);
  camera.position.z = 1100;
  const style = getComputedStyle(el);
  const c = (ramp: string) => style.getPropertyValue("--color-" + ramp).trim();
  const dark = c("neutral-900"),
    black = c("neutral-950"),
    steel = c("neutral-300"),
    cream = c("orange-50"),
    blue = c("blue-600"),
    orange = c("amber-400"),
    gold = c("amber-200");
  const key = new T.DirectionalLight(c("neutral-0"), 2.5);
  key.position.set(-4, 6, 6);
  const rim = new T.DirectionalLight(c("amber-100"), 3.1);
  rim.position.set(5, 3, -3);
  const sky = new T.HemisphereLight(c("neutral-0"), c("orange-200"), 1.8);
  scene.add(key, rim, sky);
  const groups = buttons.map(() => new T.Group());
  scene.add(...groups);
  function mesh(
    g: T.Group,
    geo: T.BufferGeometry,
    col: string,
    x: number,
    y: number,
    z: number,
    metalness = 0,
  ) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: col, roughness: 0.4, metalness }),
    );
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function box(
    g: T.Group,
    col: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.05,
    metal = 0,
  ) {
    return mesh(g, new RoundedBoxGeometry(w, h, d, 3, r), col, x, y, z, metal);
  }
  function disc(
    g: T.Group,
    col: string,
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
    metal = 0.15,
  ) {
    const m = mesh(g, new T.CylinderGeometry(r, r, d, 64), col, x, y, z, metal);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function print(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    paint: (p: CanvasRenderingContext2D) => void,
  ) {
    const label = document.createElement("canvas");
    label.width = 1024;
    label.height = 512;
    const p = label.getContext("2d")!;
    paint(p);
    const map = new T.CanvasTexture(label);
    map.colorSpace = T.SRGBColorSpace;
    const plane = mesh(g, new T.PlaneGeometry(w, h), cream, x, y, z);
    plane.material.map = map;
    plane.material.transparent = true;
    plane.material.side = T.DoubleSide;
    return plane;
  }
  const [bag, cam, pass, book] = groups;
  // Shell halves, zipper, wheels, telescoping handle and destination decals.
  box(bag, dark, 0, -0.12, 0, 1.49, 1.9, 0.77, 0.2);
  for (const k of [-1, 1]) {
    box(bag, orange, 0, -0.12, k * 0.229, 1.52, 1.95, 0.43, 0.19);
    box(bag, steel, k * 0.26, 0.99, 0, 0.08, 0.63, 0.09, 0.03, 0.5);
    box(bag, dark, k * 0.26, 0.88, 0, 0.105, 0.18, 0.115);
    for (const j of [-1, 1])
      disc(bag, dark, k * 0.54, -1.15, j * 0.22, 0.13, 0.16);
  }
  box(bag, dark, 0, 1.29, 0, 0.69, 0.14, 0.15, 0.065);
  box(bag, dark, 0.79, 0, 0, 0.12, 0.61, 0.18);
  for (let i = -3; i <= 3; i++)
    box(bag, orange, i * 0.176, -0.13, 0.438, 0.114, 1.68, 0.075, 0.037);
  print(bag, -0.23, 0.23, 0.482, 0.74, 0.37, (p) => {
    p.fillStyle = cream;
    p.beginPath();
    p.roundRect(0, 0, 1024, 512, 92);
    p.fill();
    p.fillStyle = blue;
    p.font = "900 320px Arial";
    p.textAlign = "center";
    p.fillText("DEL", 512, 342);
  }).rotation.z = 0.25;
  disc(bag, c("red-500"), 0.31, -0.51, 0.483, 0.205, 0.021);
  print(bag, 0.31, -0.51, 0.499, 0.37, 0.19, (p) => {
    p.fillStyle = cream;
    p.font = "bold 430px Arial";
    p.fillText("✈", 300, 400);
  }).rotation.z = 0.46;
  // Compact camera, stepped lens and a coated glass highlight.
  box(cam, blue, 0, 0, 0, 2.48, 1.58, 0.67, 0.22);
  box(cam, steel, 0, 0.54, 0.01, 2.49, 0.47, 0.68, 0.12, 0.22);
  box(cam, dark, -0.92, -0.13, 0.3, 0.5, 1.23, 0.34, 0.15);
  box(cam, black, 0.79, 0.54, 0.35, 0.52, 0.25, 0.03);
  box(cam, cream, 0.79, 0.54, 0.37, 0.4, 0.16, 0.02);
  for (const x of [-0.76, 0.74]) {
    const dial = disc(cam, dark, x, 0.84, 0, 0.214, 0.17);
    dial.rotation.x = 0;
  }
  for (let i = 0; i < 6; i++)
    disc(
      cam,
      [dark, steel, black, dark, c("blue-950"), black][i],
      0.12,
      -0.08,
      0.39 + i * 0.081,
      [0.74, 0.673, 0.6, 0.51, 0.43, 0.29][i],
      0.12,
      0.28,
    );
  disc(cam, c("azure-300"), 0.003, 0.06, 0.87, 0.087, 0.015);
  disc(cam, c("red-500"), -0.87, 0.54, 0.35, 0.074, 0.028);
  print(cam, -0.4, 0.54, 0.354, 0.58, 0.18, (p) => {
    p.fillStyle = black;
    p.font = "bold 265px Arial";
    p.fillText("Cosmos", 0, 343);
  });
  // Paper pass with perforation and printed route.
  box(pass, cream, 0, 0, 0, 2.84, 1.25, 0.06, 0.03);
  print(pass, 0, 0, 0.034, 2.81, 1.22, (p) => {
    p.fillStyle = blue;
    p.fillRect(0, 0, 1024, 106);
    p.fillStyle = cream;
    p.font = "bold 52px Arial";
    p.fillText("✈    COSMOS", 36, 71);
    p.font = "bold 33px Arial";
    p.fillText("BOARDING PASS", 656, 69);
    p.fillStyle = black;
    p.font = "bold 140px Arial";
    p.fillText("DEL", 34, 312);
    p.fillText("GOI", 458, 312);
    p.font = "80px Arial";
    p.fillText("→", 340, 286);
    p.font = "32px monospace";
    p.fillText("GATE  05     SEAT  12A", 38, 452);
    p.setLineDash([15, 10]);
    p.lineWidth = 3;
    p.beginPath();
    p.moveTo(781, 111);
    p.lineTo(781, 512);
    p.stroke();
    for (let i = 0; i < 60; i++)
      p.fillRect(828, 148 + i * 5.45, 151, i % 3 === 0 ? 4 : 2);
  });
  box(book, c("red-900"), 0, 0, 0, 1.64, 2.23, 0.19, 0.08);
  box(book, cream, 0.03, 0, 0.026, 1.58, 2.14, 0.16);
  box(book, c("red-600"), 0, 0, 0.125, 1.65, 2.23, 0.075, 0.045);
  box(book, c("red-700"), -0.784, 0, 0.02, 0.107, 2.225, 0.275);
  print(book, 0, 0.64, 0.165, 1.29, 0.39, (p) => {
    p.fillStyle = gold;
    p.font = "bold 189px Arial";
    p.textAlign = "center";
    p.fillText("PASSPORT", 512, 326);
  });
  print(book, 0, -0.08, 0.166, 0.9, 0.9, (p) => {
    p.scale(2, 1);
    p.strokeStyle = gold;
    p.lineWidth = 13;
    for (const w of [230, 117]) {
      p.beginPath();
      p.ellipse(256, 256, w, 230, 0, 0, 7);
      p.stroke();
    }
    for (const y of [158, 256, 354]) {
      p.beginPath();
      p.moveTo(51, y);
      p.lineTo(461, y);
      p.stroke();
    }
  });
  box(book, gold, 0, -0.82, 0.167, 0.38, 0.22, 0.012);
  disc(book, c("red-700"), 0, -0.82, 0.18, 0.062, 0.01);
  const base = [
    [-0.28, -0.49, -0.32],
    [0.26, -0.45, 0.3],
    [-0.24, 0.34, -0.27],
    [0.23, -0.44, 0.26],
  ];
  let frame = 0,
    visible = true,
    time = 0,
    last = 0,
    hover = -1,
    dx = 0,
    dy = 0;
  const dispose: (() => void)[] = [];
  const render = (now: number) => {
    cancelAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(40, now - last);
    if (!still) time += dt / 1000;
    last = now;
    groups.forEach((g, i) => {
      const [u, v, w] = base[i],
        h = hover === i;
      const a = Math.sin(time * 0.84 + i * 2);
      const blend = still || !g.userData.ready ? 1 : 1 - Math.exp(-dt * 0.013);
      g.userData.ready = true;
      g.rotation.x +=
        (u + a * 0.08 + (h ? dy * 0.42 : 0) - g.rotation.x) * blend;
      g.rotation.y +=
        (v + a * 0.16 + (h ? dx * 0.55 : 0) - g.rotation.y) * blend;
      g.rotation.z = w + a * 0.08;
      g.position.y = g.userData.y + a * g.userData.scale * 0.088;
      g.scale.setScalar(
        g.scale.x + (g.userData.scale * (h ? 1.055 : 1) - g.scale.x) * blend,
      );
    });
    renderer.render(scene, camera);
    if (!still) frame = requestAnimationFrame(render);
  };
  function resize() {
    const w = el.clientWidth,
      h = el.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 650 ? 1.25 : 1.6));
    renderer.setSize(w, h, false);
    camera.right = w / 2;
    camera.left = -w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    buttons.forEach((b, i) => {
      const g = groups[i];
      g.position.x = b.offsetLeft + b.offsetWidth / 2 - w / 2;
      g.userData.y = h / 2 - b.offsetTop - b.offsetHeight / 2;
      g.userData.scale = b.offsetWidth / 3.12;
      g.userData.ready = false;
    });
    render(performance.now());
  }
  buttons.forEach((b, i) => {
    function point(e: PointerEvent) {
      if (still) return;
      const bounds = b.getBoundingClientRect();
      hover = i;
      dx = (e.clientX - bounds.left) / bounds.width - 0.5;
      dy = (e.clientY - bounds.top) / bounds.height - 0.5;
    }
    function leave() {
      hover = -1;
    }
    b.addEventListener("pointermove", point);
    b.addEventListener("pointerleave", leave);
    dispose.push(() => {
      b.removeEventListener("pointermove", point);
      b.removeEventListener("pointerleave", leave);
    });
  });
  el.prepend(view);
  resize();
  el.classList.add("loaded");
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    render(performance.now());
  });
  io.observe(el);
  function restore() {
    el.classList.add("loaded");
    resize();
  }
  function fallback() {
    el.classList.remove("loaded");
  }
  view.addEventListener("webglcontextlost", fallback);
  view.addEventListener("webglcontextrestored", restore);
  return {
    update(paused: boolean, darkMode: boolean) {
      still = paused;
      sky.intensity = darkMode ? 1.15 : 1.8;
      rim.color.set(c(darkMode ? "azure-200" : "amber-100"));
      render(performance.now());
    },
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      dispose.forEach((fn) => fn());
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      view.removeEventListener("webglcontextlost", fallback);
      view.removeEventListener("webglcontextrestored", restore);
      renderer.dispose();
      view.remove();
      el.classList.remove("loaded");
    },
  };
}
