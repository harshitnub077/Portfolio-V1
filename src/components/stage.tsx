"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Day } from "@/lib/github";
import { STRIDE, type Shape, molecule, random, samurai, terrain, walks } from "@/lib/shapes";

/**
 * One cloud of particles behind the whole page. Each scroll moment owns one 0-to-1 number here and GSAP moves it.
 * The scene is always worked out from all of them together, so jumping around the page can't leave it half-changed.
 */
export const START = { intro: 0, enter: 0, dissolve: 0, survive: 0, lab: 0, tox: 0, chart: 0, year: 0, turn: 0, path: 0, contact: 0, off: 0 };
export const stage = { ...START };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** `shape` runs 0 samurai, 1 random walks, 2 molecule, 3 contribution terrain, 4 samurai again. */
const scene = () => ({
  shape: stage.dissolve + stage.tox + stage.year + stage.contact,
  light: clamp(1 - 0.78 * stage.enter + 0.78 * stage.dissolve - stage.lab + stage.tox - stage.chart + stage.year - stage.path + stage.contact - stage.off),
  survive: clamp(stage.survive - stage.tox),
  lift: 0.5 * (stage.enter - stage.dissolve),
  turn: stage.turn * 4,
});

const VERT = `
attribute vec3 a; attribute vec2 ai; attribute vec3 b; attribute vec2 bi; attribute vec4 seed;
uniform float mixer, intro, survive, light, time, dpr, aspect, height;
uniform vec4 fitA, fitB; uniform vec2 rotA, rotB, mouse;
varying float vLight; varying float vRed;
vec3 place(vec3 p, vec4 fit, vec2 r) {
  float c = cos(r.x), s = sin(r.x); p.xz = mat2(c, -s, s, c) * p.xz;
  c = cos(r.y); s = sin(r.y); p.yz = mat2(c, s, -s, c) * p.yz;
  return p * fit.w + fit.xyz;
}
void main() {
  float t = clamp(mixer * 1.7 - seed.x * 0.7, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(place(a, fitA, rotA), place(b, fitB, rotB), t);
  float mid = sin(t * 3.14159);
  float angle = seed.y * 6.2831 + time * 0.25 + t * 3.0;
  p += vec3(cos(angle), sin(angle * 1.3), sin(angle)) * mid * (0.35 + seed.z * 1.5);
  float out_ = 1.0 - clamp(intro * 1.5 - seed.x * 0.5, 0.0, 1.0);
  out_ = out_ * out_ * out_;
  p += (seed.xyz - 0.5) * vec3(12.0, 9.0, 8.0) * out_;
  p += 0.006 * vec3(sin(time + seed.y * 40.0), cos(time * 0.8 + seed.z * 40.0), 0.0);
  float depth = 6.0 - p.z;
  vec2 screen = p.xy * 2.747 / depth;
  vec2 away = screen - mouse;
  float push = smoothstep(0.34, 0.0, length(away));
  p.xy += normalize(away + 0.0001) * push * 0.26 * (0.4 + seed.w);
  p.z += push * 0.5 * seed.w;
  depth = 6.0 - p.z;
  gl_Position = vec4(p.x * 2.747 / aspect, p.y * 2.747, 0.0, depth);
  vec2 info = mix(ai, bi, t);
  float alive = mix(1.0, info.y > 0.5 ? 1.0 : 0.06, survive);
  vRed = info.y;
  vLight = info.x * alive * light * (1.0 - out_ * 0.7);
  gl_PointSize = max(1.0, height * dpr * (0.0118 + 0.006 * info.x + push * 0.01) * (0.75 + seed.w * 0.5) / depth);
}`;

const FRAG = `
precision mediump float;
varying float vLight; varying float vRed;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float dot_ = smoothstep(0.5, 0.25, d);
  vec3 colour = mix(vec3(0.94, 0.92, 0.88), vec3(1.0, 0.2, 0.1), smoothstep(0.3, 0.7, vRed));
  gl_FragColor = vec4(colour, dot_ * min(vLight * 1.15, 1.0));
}`;

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function Stage({ days }: { days: Day[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
    if (!el || !gl) return;
    const program = compile(gl);
    if (!program) return;
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);

    const small = window.matchMedia("(max-width: 860px)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COUNT = small ? 13000 : 26000;
    const u = (name: string) => gl.getUniformLocation(program, name);
    const loc = {
      mixer: u("mixer"), intro: u("intro"), survive: u("survive"), light: u("light"), time: u("time"), dpr: u("dpr"),
      aspect: u("aspect"), height: u("height"), fitA: u("fitA"), fitB: u("fitB"), rotA: u("rotA"), rotB: u("rotB"), mouse: u("mouse"),
    };
    const buffer = (data: Float32Array) => {
      const b = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return b;
    };
    const point = (name: string, size: number, stride: number, offset: number) => {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride * 4, offset * 4);
    };

    let shapes: WebGLBuffer[] = [];
    let bound = -1;
    const bind = (i: number) => {
      if (i === bound) return;
      bound = i;
      gl.bindBuffer(gl.ARRAY_BUFFER, shapes[i]);
      point("a", 3, STRIDE, 0);
      point("ai", 2, STRIDE, 3);
      gl.bindBuffer(gl.ARRAY_BUFFER, shapes[Math.min(i + 1, shapes.length - 1)]);
      point("b", 3, STRIDE, 0);
      point("bi", 2, STRIDE, 3);
    };

    // Where each shape sits: x, y, z, scale
    let fit: number[][] = [];
    let aspect = 1;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      gl.viewport(0, 0, el.width, el.height);
      aspect = el.clientWidth / el.clientHeight;
      const wide = Math.min(1, aspect / 1.5);
      const tall = aspect < 0.95;
      fit = [
        tall ? [0.02, 0.62, 0, 1.18] : [0.85 * wide, 0.42, 0, 1.92],
        tall ? [0, 0.45, 0, 0.29] : [0, 0.05, 0, 0.94 * wide],
        tall ? [0, 0.95, 0, 0.4] : [1.35 * wide, 0.1, 0, 0.98 * wide],
        tall ? [0, -0.35, 0, 0.42] : [0, -0.5, 0, 0.92 * wide],
        tall ? [0.02, -0.2, 0, 1.0] : [1.1 * wide, -0.35, 0, 1.75],
      ];
    };
    resize();
    window.addEventListener("resize", resize);

    // Pointer, eased by GSAP so the cloud parts and closes smoothly
    const pointer = { x: 9, y: 9, tiltX: 0, tiltY: 0 };
    const ease = { duration: 0.55, ease: "power3.out" };
    const toX = gsap.quickTo(pointer, "x", ease);
    const toY = gsap.quickTo(pointer, "y", ease);
    const tiltX = gsap.quickTo(pointer, "tiltX", { duration: 1.4, ease: "power3.out" });
    const tiltY = gsap.quickTo(pointer, "tiltY", { duration: 1.4, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = 1 - (e.clientY / window.innerHeight) * 2;
      if (pointer.x > 5) {
        pointer.x = nx * aspect;
        pointer.y = ny;
      }
      toX(nx * aspect);
      toY(ny);
      tiltX(nx);
      tiltY(ny);
    };
    if (!still) window.addEventListener("pointermove", move, { passive: true });

    const draw = (time: number) => {
      if (!shapes.length || gl.isContextLost()) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const now3d = scene();
      if (now3d.light < 0.01) return;
      const i = Math.min(Math.floor(now3d.shape), shapes.length - 1);
      const j = Math.min(i + 1, shapes.length - 1);
      bind(i);
      const now = still ? 0 : time;
      const rot = [
        [pointer.tiltX * 0.22, pointer.tiltY * -0.06],
        [pointer.tiltX * 0.12 - 0.12, 0.06],
        [now * 0.28, 0.18 + pointer.tiltY * -0.15],
        [-0.5 + now3d.turn * 0.25 + pointer.tiltX * 0.1, 0.42],
        [pointer.tiltX * 0.22, pointer.tiltY * -0.06],
      ];
      gl.uniform1f(loc.mixer, now3d.shape - i);
      gl.uniform1f(loc.intro, stage.intro);
      gl.uniform1f(loc.survive, now3d.survive);
      gl.uniform1f(loc.light, now3d.light);
      gl.uniform1f(loc.time, now);
      gl.uniform1f(loc.dpr, dpr);
      gl.uniform1f(loc.aspect, aspect);
      gl.uniform1f(loc.height, el.clientHeight);
      gl.uniform4f(loc.fitA, fit[i][0], fit[i][1] + now3d.lift, fit[i][2], fit[i][3]);
      gl.uniform4f(loc.fitB, fit[j][0], fit[j][1] + now3d.lift, fit[j][2], fit[j][3]);
      gl.uniform2f(loc.rotA, rot[i][0], rot[i][1]);
      gl.uniform2f(loc.rotB, rot[j][0], rot[j][1]);
      gl.uniform2f(loc.mouse, pointer.x, pointer.y);
      gl.drawArrays(gl.POINTS, 0, COUNT);
    };

    let live = true;
    fetch("/art/samurai.bin")
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("points"))))
      .then((raw) => {
        if (!live) return;
        const figure = samurai(new Uint16Array(raw), COUNT);
        const all: Shape[] = [figure, walks(COUNT), molecule(COUNT), terrain(days, COUNT)];
        shapes = all.map(buffer);
        shapes.push(shapes[0]);
        const r = random(1);
        buffer(Float32Array.from({ length: COUNT * 4 }, r));
        point("seed", 4, 4, 0);
        if (still) stage.intro = 1;
        else gsap.fromTo(stage, { intro: 0 }, { intro: 1, duration: 2.6, ease: "power2.inOut" });
        gsap.ticker.add(draw);
      })
      .catch(() => el.remove());

    return () => {
      live = false;
      gsap.ticker.remove(draw);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      // The context is left alone: React reuses this canvas in development, and a lost context can't come back
    };
  }, [days]);

  return <canvas ref={canvas} className="stage" aria-hidden="true" />;
}
