import * as T from "three";
import { clamp, ease, type Study } from "../hero-prototype/stage";
import { frame, tau } from "./motion";
import { sculpture, vertex } from "./sculpture";

// The same cross-section revolves around each washer's axis. Soft shoulders
// catch the strip lights while the flat sides fall into the next washer's shade.
function washer() {
  const profile: T.Vector2[] = [];
  const corners = [
    [0.91, 0.03],
    [0.91, -0.03],
    [0.44, -0.03],
    [0.44, 0.03],
  ];
  for (const [i, [x, y]] of corners.entries()) {
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI / 2 - ((i + k / 8) * Math.PI) / 2;
      profile.push(
        new T.Vector2(x + 0.09 * Math.cos(a), y + 0.09 * Math.sin(a)),
      );
    }
  }
  profile.push(profile[0]);
  return new T.LatheGeometry(profile.reverse(), 88);
}

const enamel = `
  varying vec3 n;
  varying vec3 local;
  uniform vec3 dye;
  uniform float gap;
  uniform float endCap;
  void main() {
    vec3 N=normalize(n);
    float r=length(local.xz);
    float face=abs(local.y)/.12;
    float light=clamp(dot(N,normalize(vec3(-.44,.85,.5)))*.54+.57,0.,1.);
    float ao=mix(.52+.48*smoothstep(.72,1.,r),1.,max(gap,endCap));
    ao*=.65+.35*smoothstep(.34,.44,r);
    vec3 base=mix(dye*dye*.48,dye*1.03,pow(light,.68));
    base+=dye*vec3(.09,.07,.09)*max(-N.y,0.);
    base=mix(base,vec3(1.),.19*pow(light,3.5))*ao;
    vec3 R=reflect(vec3(0.,0.,-1.),N);
    float box=(1.-smoothstep(.14,.19,abs(R.x+.18*R.y+.33)))*smoothstep(.25,.65,R.y);
    float shine=pow(max(dot(N,normalize(vec3(-.22,.72,.64))),0.),54.);
    float strip=exp(-pow(abs(R.y+.50*R.x-.64)*11.,2.))*smoothstep(-.42,.25,R.z);
    float edge=pow(1.-max(N.z,0.),3.);
    base+=vec3(.94,.98,1.)*(.18*box+.37*shine+.38*strip+.24*edge)*ao;
    base+=vec3(.45,.52,.64)*.45*exp(-abs(R.y+.95)*16.)*ao;
    base*=1.-.14*face*(1.-endCap);
    gl_FragColor=vec4(base,1.);
  }
`;

const pigments = [
  "#3314ed",
  "#284dff",
  "#167cff",
  "#0facff",
  "#27dcec",
  "#28dba9",
  "#a1ea2a",
  "#dafe18",
  "#ffea00",
  "#ffcc00",
  "#ffa400",
  "#ff7000",
  "#ff5009",
  "#ff3211",
  "#ff1c49",
  "#ff2882",
  "#ff40ba",
  "#ec5aff",
  "#ac67ff",
  "#8752ff",
  "#6721fe",
  "#5118f8",
  "#3640ff",
  "#0068ff",
  "#009dff",
  "#00cbea",
  "#25e3bf",
];
const count = pigments.length;
const step = 16.7;
const home = (i: number) => (i - (count - 1) / 2) * step;
const arch = (i: number) => 49 * Math.sin((i / (count - 1)) * tau - 0.52);

const fallback: Study = () => (s) => {
  const { width, x } = frame(s, true),
    c = s.ctx;
  const fit = Math.min(1, width / 570);
  c.scale(fit, fit);
  for (let i = 0; i < count; i++) {
    c.save();
    const wave = Math.sin(Math.PI * s.tap) * Math.cos(i * 0.4 - s.tap * 7);
    const bounce = Math.exp(-(((x / fit - home(i)) / 57) ** 2)) * s.hover;
    c.translate(
      home(i),
      -arch(i) - wave * 32 - 32 * bounce + 45 * (1 - ease(s.enter)),
    );
    c.scale(0.5, 1);
    const g = c.createLinearGradient(0, -66, 0, 66);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.22, pigments[i]);
    g.addColorStop(1, "#1a073e");
    c.lineWidth = 42;
    c.strokeStyle = g;
    c.beginPath();
    c.arc(0, 0, 46, 0, tau);
    c.stroke();
    c.restore();
  }
};

export const tactile = sculpture((scene) => {
  const geo = washer();
  const discs = pigments.map((color, i) => {
    const mat = new T.ShaderMaterial({
      uniforms: {
        dye: { value: new T.Color(color).convertLinearToSRGB() },
        gap: { value: 0 },
        endCap: { value: i === count - 1 ? 1 : 0 },
      },
      vertexShader: vertex,
      fragmentShader: enamel,
    });
    const mesh = new T.Mesh(geo, mat);
    scene.add(mesh);
    return { mesh, x: 0, y: 0, vx: 0, vy: 0 };
  });
  const axis = new T.Vector3(0, 1, 0),
    direction = new T.Vector3();
  let grabbed = -1,
    anchor = 0,
    prevTap = 1;
  return (s, view) => {
    const fit = Math.min(1.09, view.width / 573);
    const x = view.x / fit,
      y = -view.y / fit;
    const index = (x: number) =>
      clamp(Math.round(x / step + (count - 1) / 2), 0, count - 1);
    if (s.drag === 1 && grabbed === -1) {
      grabbed = index(x);
      anchor = x;
    }
    if (s.drag !== 1) grabbed = -1;
    if (s.tap < prevTap) {
      const hit = index(view.tap.x / fit);
      discs.forEach((d, i) => {
        const impulse = Math.exp(-0.15 * (i - hit) ** 2);
        d.vy += impulse * 765;
        d.vx += impulse * (i - hit) * 240;
      });
    }
    prevTap = s.tap;
    // Coupled springs carry the impulse to the neighbours. Constrain axial
    // separation after each substep so a fast pull cannot reverse the stack.
    const steps = Math.max(1, Math.ceil(s.dt / 6)),
      h = s.dt / 1000 / steps;
    for (let k = 0; k < steps; k++) {
      for (let i = 0; i < count; i++) {
        const d = discs[i],
          left = discs[i - 1] ?? d,
          right = discs[i + 1] ?? d;
        const near = Math.exp(-(((x - home(i)) / 53) ** 2));
        const held = grabbed === i;
        const dx = held ? clamp(x - anchor, -73, 73) : 0;
        const dy = held
          ? clamp(y - arch(i), -62, 62)
          : s.hover * near * clamp(17 + y * 0.25, -18, 32);
        const stiffness = held ? 2200 : 235;
        const drag = held ? 72 : 16;
        d.vx +=
          h *
          ((dx - d.x) * stiffness +
            1250 * (left.x + right.x - 2 * d.x) -
            drag * d.vx);
        d.vy +=
          h *
          ((dy - d.y) * stiffness +
            1650 * (left.y + right.y - 2 * d.y) -
            drag * d.vy);
      }
      for (const d of discs) {
        d.x += d.vx * h;
        d.y += d.vy * h;
      }
      for (let i = 1; i < count; i++) {
        const a = discs[i - 1],
          b = discs[i];
        const contact = (a.x - b.x - 2.25) * 0.5;
        if (contact > 0) {
          a.x -= contact;
          b.x += contact;
          const v = Math.max(0, a.vx - b.vx) * 0.6;
          a.vx -= v;
          b.vx += v;
        }
      }
    }
    const moving = discs.some(
      (d) =>
        Math.abs(d.vx) + Math.abs(d.vy) > 0.07 ||
        (!s.hover && Math.abs(d.x) + Math.abs(d.y) > 0.01),
    );
    for (const [i, d] of discs.entries()) {
      if (!moving && !s.hover) d.x = d.y = d.vx = d.vy = 0;
      const t = i / (count - 1),
        reveal = ease(s.enter * 1.55 - t * 0.55);
      const size = 66 + 7 * Math.sin(t * tau * 1.5);
      const headroom = 155 / fit - size - Math.sign(d.y) * arch(i);
      const dx = home(i) + d.x,
        dy = arch(i) + headroom * Math.tanh(d.y / headroom);
      const turn = 1 - reveal;
      d.mesh.position.set(dx + turn * 42, dy * reveal + turn * 27, dx * 0.61);
      direction
        .set(
          1,
          0.055 * Math.sin(t * tau) + 0.002 * d.y,
          0.62 + 0.14 * Math.cos(t * tau) + turn * 0.4,
        )
        .normalize();
      d.mesh.quaternion.setFromUnitVectors(axis, direction);
      d.mesh.scale.set(size, 62, size);
      d.mesh.material.uniforms.gap.value = clamp(
        ((discs[i + 1]?.x ?? 0) - d.x) / 18,
      );
    }
    scene.scale.setScalar(fit);
    s.ctx.globalAlpha = ease(s.enter * 3);
    return moving;
  };
}, fallback);
