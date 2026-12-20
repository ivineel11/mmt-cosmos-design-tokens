import * as T from "three";
import type { Stage, Study } from "../hero-prototype/stage";
import { frame } from "./motion";

type View = ReturnType<typeof frame>;
type Sculpture = (scene: T.Scene) => (s: Stage, view: View) => boolean;

// Render the solids at the same pixel density as the other studies. The
// comparison owns one 2D canvas, including when moving between renderers.
export function sculpture(build: Sculpture, fallback: Study): Study {
  return () => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) return fallback();
    const renderer = new T.WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: true,
    });
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2400);
    camera.position.z = 1000;
    const animate = build(scene);
    const draw = (s: Stage) => {
      const view = frame(s, true);
      const { width, height } = view;
      const pixels = s.ctx.canvas.width / s.w;
      const w = Math.round(width * pixels),
        h = Math.round(height * pixels);
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(w, h, false);
        camera.left = -width / 2;
        camera.right = width / 2;
        camera.top = height / 2;
        camera.bottom = -height / 2;
        camera.updateProjectionMatrix();
      }
      const moving = animate(s, view);
      renderer.render(scene, camera);
      s.ctx.drawImage(canvas, -width / 2, -height / 2, width, height);
      return moving;
    };
    draw.dispose = () => {
      const geometries = new Set<T.BufferGeometry>();
      const materials = new Set<T.Material>();
      scene.traverse((m) => {
        if (m instanceof T.Mesh) {
          geometries.add(m.geometry);
          materials.add(m.material);
        }
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
    return draw;
  };
}

// Keep lighting in camera space while the sculpture turns.
export const vertex = `
  varying vec3 n;
  varying vec3 local;
  varying vec2 st;
  void main() {
    n=normalize(normalMatrix*normal);
    local=position;
    st=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
