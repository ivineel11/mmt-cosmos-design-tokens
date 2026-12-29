import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plane } from "lucide-react";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import atlas from "world-atlas/land-110m.json";
import type { SceneProps } from "./concepts";

const routes = [
  ["Paris", 2, 49],
  ["Tokyo", 140, 36],
  ["Nairobi", 37, -1],
  ["Bali", 115, -8],
] as const;
const rad = Math.PI / 180;
// Sample land at nearly uniform distance on the sphere once, before projection.
const land: number[][] = [];
function getLand() {
  if (land.length) return land;
  const map = document.createElement("canvas");
  map.width = 1440;
  map.height = 720;
  const c = map.getContext("2d")!;
  const geo = feature(
    atlas as unknown as Topology,
    atlas.objects.land as unknown as GeometryCollection,
  );
  for (const g of geo.features) {
    if (g.geometry.type !== "MultiPolygon") continue;
    for (const polygon of g.geometry.coordinates) {
      c.beginPath();
      for (const ring of polygon) {
        // The shared antimeridian endpoints can be encoded on the opposite
        // edge. Keep the closing edge local to avoid a stripe across the oceans.
        const east =
          ring.some(([lng]) => lng > 175) &&
          !ring.some(([lng]) => lng < -150 && lng > -179);
        ring.forEach(([lng, y], i) => {
          const x = east && lng === -180 ? 180 : lng;
          if (i) c.lineTo(720 + x * 4, 360 - y * 4);
          else c.moveTo(720 + x * 4, 360 - y * 4);
        });
        c.closePath();
      }
      c.fill("evenodd");
    }
  }
  const pixels = c.getImageData(0, 0, 1440, 720).data;
  for (let lat = -88; lat < 86; lat += 1.3) {
    const r = Math.cos(lat * rad);
    for (let lng = -180; lng < 180; lng += 1.3 / r) {
      if (
        pixels[
          (Math.floor(360 - lat * 4) * 1440 + Math.floor(720 + lng * 4)) * 4 + 3
        ] > 90
      )
        land.push([
          Math.sin(lng * rad) * r,
          Math.sin(lat * rad),
          Math.cos(lng * rad) * r,
        ]);
    }
  }
  return land;
}
export default function Globe({ night, still }: SceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [route, set] = useState(0);
  const angle = useRef(61);
  const lastRoute = useRef<number>(undefined);
  const elapsed = useRef(0);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const dots = getLand();
    const style = getComputedStyle(canvas);
    const color = (key: string) => {
      // Canvas expands shorthand hex before we add per-layer alpha.
      ctx.fillStyle = style.getPropertyValue("--color-" + key).trim();
      return ctx.fillStyle;
    };
    const white = color("neutral-0"),
      light = color("azure-200"),
      blue = color("blue-600"),
      ink = color("blue-950"),
      aqua = color("azure-400"),
      gold = color("amber-300");
    const [, to] = routes[route];
    let drag: number | null = null,
      target = still && lastRoute.current === route ? angle.current : (77 + to) * 0.5 + 10,
      frame = 0,
      time = elapsed.current,
      last = 0,
      visible = true;
    lastRoute.current = route;
    const tilt = 22 * rad,
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    function draw(now: number) {
      cancelAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(45, now - last);
      last = now;
      // Hold the idle offset at its displayed angle throughout a drag.
      if (!still && drag === null) time += dt / 1000;
      angle.current +=
        (target - angle.current) *
        (still || drag !== null ? 1 : 1 - Math.exp(-dt * 0.006));
      const a = (angle.current + Math.sin(time * 0.32) * 5) * rad;
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const scale = canvas.width / 800;
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      ctx.clearRect(-400, -400, 800, 800);
      const R = 333;
      function project(lng: number, lat: number) {
        const t = lng * rad - a,
          l = lat * rad,
          z = Math.cos(t) * Math.cos(l);
        return [
          R * Math.sin(t) * Math.cos(l),
          R * (st * z - ct * Math.sin(l)),
          ct * z + st * Math.sin(l),
        ];
      }
      const halo = ctx.createRadialGradient(0, 0, 320, 0, 0, 398);
      halo.addColorStop(0, aqua + "61");
      halo.addColorStop(1, aqua + "00");
      ctx.fillStyle = halo;
      ctx.fillRect(-400, -400, 800, 800);
      const ocean = ctx.createRadialGradient(-124, -184, 12, -75, -90, 465);
      ocean.addColorStop(0, night ? blue : light);
      ocean.addColorStop(0.45, night ? ink : aqua);
      ocean.addColorStop(0.78, night ? color("neutral-950") : blue);
      ocean.addColorStop(1, night ? ink : color("indigo-950"));
      ctx.fillStyle = ocean;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, 7);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = white + "35";
      ctx.beginPath();
      for (let i = -90; i < 180; i += 15) {
        for (let t = -90; t <= 90; t += 3) {
          const [x, y, z] = project(i + angle.current, t);
          if (z < 0 || t === -90) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      for (let i = -75; i <= 75; i += 15) {
        for (let t = -180; t <= 180; t += 3) {
          const [x, y, z] = project(t + angle.current, i);
          if (z < 0 || t === -180) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.fillStyle = night ? gold : white;
      ctx.beginPath();
      for (const [x, y, z] of dots) {
        const d = x * sa + z * ca,
          v = d * ct + st * y;
        if (v <= 0) continue;
        const u = R * (x * ca - z * sa),
          w = R * (st * d - ct * y),
          s = (night ? 1.95 : 2.8) * Math.sqrt(v);
        ctx.moveTo(u + s, w);
        ctx.arc(u, w, s, 0, Math.PI * 2);
      }
      ctx.fill();
      const rim = ctx.createRadialGradient(0, 0, 265, 0, 0, R);
      rim.addColorStop(0, white + "00");
      rim.addColorStop(0.8, light + "1a");
      rim.addColorStop(1, white + "b0");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, 7);
      ctx.fill();
      const [x, y, z] = project(77, 28);
      for (const [name, lng, l] of routes) {
        const [u, v, d] = project(lng, l);
        if (d < 0.01 || z < 0.01) continue;
        const active = lng === to;
        const mx = (x + u) / 2,
          my = Math.min(y, v) - (active ? 142 : 92);
        ctx.strokeStyle = active ? (night ? gold : ink) : white + "bb";
        ctx.lineWidth = active ? 3 : 1.8;
        ctx.setLineDash(active ? [] : [5, 6]);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(mx, my, u, v);
        ctx.stroke();
        ctx.setLineDash([]);
        function pin(x: number, y: number, label: string) {
          ctx.fillStyle = ink;
          ctx.strokeStyle = white;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(x, y, 9, 0, 7);
          ctx.fill();
          ctx.stroke();
          if (!label) return;
          ctx.font =
            "600 " +
            (canvas.clientWidth < 500 ? 26 : 19) +
            "px " +
            style.fontFamily;
          const width = ctx.measureText(label).width + 28;
          ctx.beginPath();
          ctx.roundRect(x - width / 2, y + 18, width, 38, 20);
          ctx.fill();
          ctx.fillStyle = white;
          ctx.textAlign = "center";
          ctx.fillText(label, x, y + 44);
        }
        pin(u, v, active ? name : "");
        if (!active) continue;
        pin(x, y, "Delhi");
        const t = 0.05 + ((0.9 * (time * 0.14 + 0.32)) % 0.9),
          b = 1 - t;
        ctx.save();
        ctx.translate(
          x * b * b + 2 * t * b * mx + t * t * u,
          y * b * b + 2 * t * b * my + v * t * t,
        );
        ctx.rotate(
          Math.atan2(b * (my - y) + t * (v - my), b * (mx - x) + t * (u - mx)),
        );
        ctx.fillStyle = night ? gold : ink;
        ctx.strokeStyle = white;
        ctx.lineWidth = 2;
        const jet = new Path2D(
          "M28 0Q25 -4 16 -4L6 -4 -8 -24 -14 -24 -7 -4 -18 -3 -23 -10 -26 -10 -24 0 -26 10 -23 10 -18 3 -7 4 -14 24 -8 24 6 4 16 4Q25 4 28 0",
        );
        ctx.stroke(jet);
        ctx.fill(jet);
        ctx.restore();
      }
      if (!still && drag === null) frame = requestAnimationFrame(draw);
    }
    function down(e: PointerEvent) {
      canvas.setPointerCapture(e.pointerId);
      target = angle.current;
      drag = e.clientX;
      draw(performance.now());
    }
    function move(e: PointerEvent) {
      if (drag !== null) {
        target -= ((e.clientX - drag) * 180) / canvas.clientWidth;
        drag = e.clientX;
        draw(performance.now());
      }
    }
    function up() {
      drag = null;
      if (!still) target = (77 + to) * 0.5 + 10;
      last = performance.now();
      draw(performance.now());
    }
    canvas.onpointerdown = down;
    canvas.onpointermove = move;
    canvas.onlostpointercapture = up;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      draw(performance.now());
    });
    observer.observe(canvas);
    const size = new ResizeObserver(() => {
      canvas.width = canvas.height = Math.max(
        1,
        Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.6)),
      );
      draw(performance.now());
    });
    size.observe(canvas);
    return () => {
      elapsed.current = time;
      size.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
          null;
    };
  }, [route, night, still]);
  return (
    <div className="globe absolute right-[1vw] top-[48%] w-[min(52vw,58rem)]">
      <canvas
        ref={ref}
        role="img"
        aria-label={"Globe showing a flight from Delhi to " + routes[route][0]}
      />
      <div className="route absolute bottom-[0.1rem] left-1/2 flex items-center gap-[1.3rem] text-[0.87rem] font-[560]">
        <button title="Previous flight" onClick={() => set((route + 3) % 4)}>
          <ChevronLeft />
        </button>
        <span aria-live="polite">
          Delhi <Plane size={16} /> {routes[route][0]}
        </span>
        <button title="Next flight" onClick={() => set((route + 1) % 4)}>
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
