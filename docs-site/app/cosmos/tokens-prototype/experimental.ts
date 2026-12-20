import * as T from "three";
import { clamp, ease, type Study } from "../hero-prototype/stage";
import { damp, frame, pulse, tau } from "./motion";
import { sculpture, vertex } from "./sculpture";

// Stripes follow the surface around both turns of the knot. The derivative
// gives a subpixel transition at grazing angles, avoiding a flickering edge.
const bands = `
  varying vec3 n;
  varying vec2 st;
  varying vec3 local;
  uniform float phase;
  uniform float night;
  void main(){
    vec3 N=normalize(n);
    float t=6.2831853*st.x;
    float turn=st.y*8.+st.x*43.+1.7*sin(3.*t+phase-.63)+phase/3.14159265-.0628;
    float width=min(.26,max(.001,fwidth(turn)*.48));
    float stripe=smoothstep(.25-width,.25+width,abs(fract(turn)-.5));
    float edge=pow(1.-max(N.z,0.),1.7);
    float dotLight=dot(N,normalize(vec3(-.34,.7,.64)));
    float lit=.45+.55*smoothstep(-.85,.86,dotLight);
    float depth=clamp(.88+local.z*.004,.58,1.);
    vec3 ivory=mix(vec3(.88,.89,1.),vec3(1.,1.,.97),lit);
    vec3 black=vec3(.015,.012,.045)+.13*edge;
    vec3 lime=vec3(.74,1.,.015);
    float tint=smoothstep(.05,.48,-sin(t*3.+phase+2.073))*smoothstep(.01,.75,.78-N.z);
    vec3 paper=mix(ivory,lime,clamp(tint*2.6+smoothstep(.93,1.,cos(t*6.+.4))*1.3,0.,1.));
    vec3 face=mix(black,paper,mix(stripe,1.-stripe,night));
    face*=lit*depth;
    face+=.13*pow(max(dotLight,0.),14.);
    face+=.08*edge;
    gl_FragColor=vec4(face,1.);
  }
`;
const fallback: Study = () => (s) => {
  const { width, x } = frame(s, true);
  const fit = Math.min(1.1, width / 530);
  const c = s.ctx;
  c.scale(fit, fit);
  const phase =
    s.hover * x * 0.004 + tau * pulse(s.tap) + (1 - ease(s.enter)) * 2;
  for (let i = 0; i < 152; i++) {
    const t = (tau * i) / 152;
    c.save();
    c.translate(157 * Math.sin(t), 65 * Math.sin(t * 2));
    c.rotate(t * 3 + phase);
    c.beginPath();
    c.ellipse(0, 0, 63, 29, 0, 0, tau);
    c.fillStyle = i % 9 === 0 ? "#c0ff00" : i % 2 ? s.ink : s.paper;
    c.fill();
    c.restore();
  }
};

export const experimental = sculpture((scene) => {
  const mat = new T.ShaderMaterial({
    uniforms: { phase: { value: 0 }, night: { value: 0 } },
    vertexShader: vertex,
    fragmentShader: bands,
  });
  const mesh = new T.Mesh(new T.TorusKnotGeometry(79, 29, 510, 88, 2, 3), mat);
  scene.add(mesh);
  let roll = 0,
    pitch = 0;
  return (s, view) => {
    const intro = 1 - ease(s.enter);
    const horizontal = clamp((s.pointer?.x ?? 0) / s.w, -0.5, 0.5);
    const vertical = clamp(view.y / view.height, -0.5, 0.5);
    const target =
      s.hover * horizontal * 1.8 + s.drag * clamp(s.offset.x / s.w, -1, 1) * 6;
    const elevation = s.hover * vertical * 1.25;
    roll = damp(roll, target, s.dt, s.drag === 1 ? 21 : 90);
    pitch = damp(pitch, elevation, s.dt, 80);
    const sweep = s.tap === 1 ? 0 : tau * (1 - Math.cos(Math.PI * s.tap)) * 0.5;
    const spin = roll + sweep + intro * 2.5;
    mesh.rotation.set(
      0.29 + pitch + 0.55 * Math.sin(spin),
      spin,
      0.12 + Math.sin(spin) * 0.23,
    );
    scene.scale.set(Math.min(1.81, view.width / 332), 0.98, 1);
    mat.uniforms.phase.value = spin;
    mat.uniforms.night.value = s.dark ? 1 : 0;
    s.ctx.globalAlpha = ease(s.enter * 2.1);
    return roll !== target || pitch !== elevation;
  };
}, fallback);
