import * as THREE from "three";
import { fbm3, noise3, rng, smoothstep } from "./noise";
import type { DonutLook } from "./looks";

// Proportions of a yeast-raised ring: ring radius 1, fat tube, slightly squashed,
// with a flatter underside where it sat on the proofing tray.
const RING = 1;
const TUBE = 0.46;
const SQUASH = 0.8;
const BOTTOM_FLAT = 0.82;
const GLAZE_T = 0.05;
const TAU = Math.PI * 2;

export interface DonutDetail {
  u: number; // segments around the ring
  v: number; // segments around the tube
  gv: number; // glaze rows
}

export const DETAIL_HIGH: DonutDetail = { u: 240, v: 96, gv: 64 };
export const DETAIL_LOW: DonutDetail = { u: 128, v: 52, gv: 34 };

interface Shape {
  seed: number;
  drips: { u: number; amp: number; w: number }[];
}

function ringRadius(u: number, s: Shape) {
  return RING * (1 + 0.03 * noise3(Math.cos(u) * 1.4, Math.sin(u) * 1.4, 0.5, s.seed));
}

function tubeRadius(u: number, v: number, ring: number, s: Shape) {
  const c = Math.cos(v);
  const px = (ring + TUBE * c) * Math.cos(u);
  const py = TUBE * Math.sin(v);
  const pz = (ring + TUBE * c) * Math.sin(u);
  const bump = 0.04 * fbm3(px * 2.1, py * 2.1, pz * 2.1, s.seed + 7) + 0.008 * noise3(px * 11, py * 11, pz * 11, s.seed + 3);
  return TUBE * (1 + bump);
}

function place(u: number, v: number, ring: number, tube: number, out: THREE.Vector3) {
  const c = Math.cos(v);
  const sv = Math.sin(v);
  out.set((ring + tube * c) * Math.cos(u), tube * sv * SQUASH * (sv < 0 ? BOTTOM_FLAT : 1), (ring + tube * c) * Math.sin(u));
  return out;
}

function angDiff(a: number, b: number) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/** How far past the outer equator (radians) the glaze runs at ring angle u. */
function edgeOut(u: number, s: Shape) {
  let e = 0.16 + 0.1 * noise3(Math.cos(u) * 2.2, Math.sin(u) * 2.2, 3.1, s.seed + 11);
  for (const d of s.drips) {
    const x = angDiff(u, d.u) / d.w;
    e += d.amp * Math.exp(-x * x);
  }
  return e;
}

function edgeIn(u: number, s: Shape) {
  return 0.3 + 0.12 * noise3(Math.cos(u) * 2.6, Math.sin(u) * 2.6, 9.7, s.seed + 13);
}

function glazeThickness(u: number, v: number, vmin: number, vmax: number, s: Shape) {
  const d = Math.min(v - vmin, vmax - v);
  const e = smoothstep(0, 0.22, d);
  const lump = 1 + 0.35 * noise3(Math.cos(u) * 3, Math.sin(u) * 3, v * 1.3, s.seed + 17);
  return GLAZE_T * Math.sqrt(e) * lump;
}

/** Point on the glaze surface plus its outward normal, used to seat toppings. */
function glazePoint(u: number, v: number, s: Shape, out: THREE.Vector3, normal: THREE.Vector3) {
  const sample = (uu: number, vv: number, o: THREE.Vector3) => {
    const ring = ringRadius(uu, s);
    const vmin = -edgeOut(uu, s);
    const vmax = Math.PI + edgeIn(uu, s);
    const t = tubeRadius(uu, vv, ring, s) + glazeThickness(uu, vv, vmin, vmax, s);
    return place(uu, vv, ring, t, o);
  };
  sample(u, v, out);
  const a = sample(u + 0.004, v, new THREE.Vector3()).sub(out);
  const b = sample(u, v + 0.004, new THREE.Vector3()).sub(out);
  normal.crossVectors(b, a).normalize();
  if (normal.y < -0.2 && v > 0.3 && v < Math.PI - 0.3) normal.negate();
  return out;
}

function colorOf(hex: string) {
  return new THREE.Color(hex);
}

function buildDough(look: DonutLook, s: Shape, detail: DonutDetail) {
  const { u: U, v: V } = detail;
  const pos = new Float32Array(U * V * 3);
  const fried = new Float32Array(U * V * 3);
  const raw = new Float32Array(U * V * 3);
  const band = colorOf(look.doughBand);
  const brown = colorOf(look.doughFried);
  const deep = brown.clone().multiplyScalar(0.72);
  const rawC = colorOf("#f4dfbd");
  const tmp = new THREE.Vector3();
  const c = new THREE.Color();

  for (let i = 0; i < U; i++) {
    const u = (i / U) * TAU;
    const ring = ringRadius(u, s);
    for (let j = 0; j < V; j++) {
      const v = (j / V) * TAU;
      const tube = tubeRadius(u, v, ring, s);
      place(u, v, ring, tube, tmp);
      const k = (i * V + j) * 3;
      pos[k] = tmp.x;
      pos[k + 1] = tmp.y;
      pos[k + 2] = tmp.z;

      // The pale ring around the middle is where the donut floated above the oil.
      const sv = Math.abs(Math.sin(v));
      const n = fbm3(tmp.x * 3, tmp.y * 3, tmp.z * 3, s.seed + 23);
      const bandW = 0.11 + 0.06 * n;
      const bandAmt = 1 - smoothstep(bandW, bandW + 0.14, sv);
      c.copy(brown).lerp(deep, smoothstep(0.55, 1, sv) * 0.55 + n * 0.25);
      c.lerp(band, bandAmt);
      fried[k] = c.r;
      fried[k + 1] = c.g;
      fried[k + 2] = c.b;

      c.copy(rawC).multiplyScalar(0.95 + n * 0.06);
      raw[k] = c.r;
      raw[k + 1] = c.g;
      raw[k + 2] = c.b;
    }
  }

  const idx: number[] = [];
  for (let i = 0; i < U; i++) {
    const i2 = (i + 1) % U;
    for (let j = 0; j < V; j++) {
      const j2 = (j + 1) % V;
      const a = i * V + j;
      const b = i2 * V + j;
      const cc = i2 * V + j2;
      const d = i * V + j2;
      idx.push(a, d, b, b, d, cc);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(fried.slice(), 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });
  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, fried, raw };
}

function buildGlaze(look: DonutLook, s: Shape, detail: DonutDetail) {
  const U = detail.u;
  const G = detail.gv;
  const pos = new Float32Array(U * (G + 1) * 3);
  const col = new Float32Array(U * (G + 1) * 3);
  const spread = new Float32Array(U * (G + 1));
  const cBase = colorOf(look.glaze);
  const cLight = colorOf(look.glazeLight);
  const cDeep = colorOf(look.glazeDeep);
  const tmp = new THREE.Vector3();
  const c = new THREE.Color();

  for (let i = 0; i < U; i++) {
    const u = (i / U) * TAU;
    const ring = ringRadius(u, s);
    const vmin = -edgeOut(u, s);
    const vmax = Math.PI + edgeIn(u, s);
    const crest = Math.PI / 2;
    for (let j = 0; j <= G; j++) {
      const v = vmin + (vmax - vmin) * (j / G);
      const t = tubeRadius(u, v, ring, s) + glazeThickness(u, v, vmin, vmax, s);
      place(u, v, ring, t, tmp);
      const k = i * (G + 1) + j;
      pos[k * 3] = tmp.x;
      pos[k * 3 + 1] = tmp.y;
      pos[k * 3 + 2] = tmp.z;
      spread[k] = v < crest ? (crest - v) / (crest - vmin) : (v - crest) / (vmax - crest);

      // Marbling: a warped noise field folded between the glaze's tones.
      const w = fbm3(tmp.x * 1.6, tmp.y * 1.6, tmp.z * 1.6, s.seed + 41);
      const m = fbm3(tmp.x * 2.4 + w * 2.2, tmp.y * 2.4, tmp.z * 2.4 - w * 2.2, s.seed + 43);
      const swirl = 0.5 + 0.5 * Math.sin(m * 7 * look.marble + w * 3);
      c.copy(cBase).lerp(cLight, swirl * (0.22 + 0.3 * look.marble));
      c.lerp(cDeep, smoothstep(0.15, 0.7, -m) * look.marble * 0.85);
      col[k * 3] = c.r;
      col[k * 3 + 1] = c.g;
      col[k * 3 + 2] = c.b;
    }
  }

  const idx: number[] = [];
  for (let i = 0; i < U; i++) {
    const i2 = (i + 1) % U;
    for (let j = 0; j < G; j++) {
      const a = i * (G + 1) + j;
      const b = i2 * (G + 1) + j;
      const cc = i2 * (G + 1) + j + 1;
      const d = i * (G + 1) + j + 1;
      idx.push(a, d, b, b, d, cc);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSpread", new THREE.BufferAttribute(spread, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const uSpread = { value: 1.0001 };
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.26,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    sheen: 0.25,
    sheenColor: cLight,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSpread = uSpread;
    shader.vertexShader = "attribute float aSpread;\nvarying float vSpread;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpread = aSpread;");
    shader.fragmentShader = "uniform float uSpread;\nvarying float vSpread;\n" + shader.fragmentShader.replace("void main() {", "void main() {\n  if (vSpread > uSpread) discard;");
  };
  mat.customProgramCacheKey = () => "donut-glaze";
  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, uSpread };
}

export interface ToppingInstance {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: THREE.Vector3;
  spread: number;
}

function buildToppings(look: DonutLook, s: Shape, detail: DonutDetail) {
  const r = rng(s.seed * 7 + 1);
  const hi = detail === DETAIL_HIGH;
  let geo: THREE.BufferGeometry | null = null;
  let count = 0;
  let mat: THREE.Material | null = null;

  switch (look.topping) {
    case "sprinkle":
      geo = new THREE.CapsuleGeometry(0.019, 0.085, 3, 8).rotateZ(Math.PI / 2);
      count = look.base === "birthday" ? 230 : 170;
      mat = new THREE.MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
      break;
    case "glitter":
      geo = new THREE.OctahedronGeometry(0.024, 0);
      count = 320;
      mat = new THREE.MeshStandardMaterial({ roughness: 0.18, metalness: 0.85 });
      break;
    case "crumb":
      geo = new THREE.IcosahedronGeometry(0.034, 0);
      count = 150;
      mat = new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true });
      break;
    case "sugar":
      geo = new THREE.TetrahedronGeometry(0.02, 0);
      count = 650;
      mat = new THREE.MeshStandardMaterial({ roughness: 0.5, flatShading: true });
      break;
    default:
      break;
  }

  const instances: ToppingInstance[] = [];
  let mesh: THREE.InstancedMesh | null = null;

  if (geo && mat && count > 0) {
    mesh = new THREE.InstancedMesh(geo, mat, count);
    const up = new THREE.Vector3(0, 1, 0);
    const n = new THREE.Vector3();
    const p = new THREE.Vector3();
    const twist = new THREE.Quaternion();
    const color = new THREE.Color();
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const u = r() * TAU;
      const vmin = -edgeOut(u, s);
      const vmax = Math.PI + edgeIn(u, s);
      // Concentrate on the top face, the way they land when tossed on by hand.
      const t = 0.5 + (r() - 0.5) * (0.62 + 0.3 * r());
      const v = THREE.MathUtils.lerp(Math.max(vmin + 0.2, 0.05), Math.min(vmax - 0.2, Math.PI - 0.05), t);
      glazePoint(u, v, s, p, n);
      const q = new THREE.Quaternion().setFromUnitVectors(up, n);
      twist.setFromAxisAngle(up, r() * TAU);
      q.multiply(twist);
      if (look.topping === "crumb" || look.topping === "sugar") {
        q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)));
      }
      const sc = look.topping === "crumb" ? new THREE.Vector3(0.6 + r() * 0.9, 0.5 + r() * 0.6, 0.6 + r() * 0.9) : new THREE.Vector3().setScalar(0.85 + r() * 0.3);
      const pos = p.clone().addScaledVector(n, look.topping === "sprinkle" ? 0.012 : 0.006);
      const crest = Math.PI / 2;
      instances.push({ position: pos, quaternion: q, scale: sc, spread: v < crest ? (crest - v) / (crest - vmin) : (v - crest) / (vmax - crest) });
      m.compose(pos, q, sc);
      mesh.setMatrixAt(i, m);
      color.set(look.toppingColors[Math.floor(r() * look.toppingColors.length)]);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  // Drizzle: a piped zig-zag of a contrasting glaze across the top.
  let drizzle: THREE.Mesh | null = null;
  if (look.topping === "drizzle") {
    const pts: THREE.Vector3[] = [];
    const n = new THREE.Vector3();
    const zig = 13 + Math.floor(r() * 4);
    const steps = hi ? 520 : 320;
    const phase = r() * TAU;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const u = phase + t * TAU;
      const v = Math.PI / 2 + Math.sin(t * TAU * zig) * 0.95 + Math.sin(t * TAU * 3) * 0.08;
      const p = new THREE.Vector3();
      glazePoint(u, v, s, p, n);
      pts.push(p.addScaledVector(n, 0.012));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const g = new THREE.TubeGeometry(curve, hi ? 1400 : 800, 0.017, 8, true);
    drizzle = new THREE.Mesh(
      g,
      new THREE.MeshPhysicalMaterial({ color: look.drizzle, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }),
    );
  }

  return { mesh, instances, drizzle };
}

export interface DonutModel {
  group: THREE.Group;
  dough: THREE.Mesh;
  glaze: THREE.Mesh;
  toppings: THREE.InstancedMesh | null;
  drizzle: THREE.Mesh | null;
  instances: ToppingInstance[];
  uSpread: { value: number };
  friedColors: Float32Array;
  rawColors: Float32Array;
  dispose: () => void;
}

export function buildDonut(look: DonutLook, detail: DonutDetail = DETAIL_HIGH): DonutModel {
  const r = rng(look.seed + 99);
  const dripCount = 6 + Math.floor(r() * 5);
  const shape: Shape = {
    seed: look.seed,
    drips: Array.from({ length: dripCount }, () => ({ u: r() * TAU, amp: 0.18 + r() * 0.42, w: 0.05 + r() * 0.07 })),
  };

  const group = new THREE.Group();
  const dough = buildDough(look, shape, detail);
  const glaze = buildGlaze(look, shape, detail);
  const tops = buildToppings(look, shape, detail);
  group.add(dough.mesh, glaze.mesh);
  if (tops.mesh) group.add(tops.mesh);
  if (tops.drizzle) group.add(tops.drizzle);

  const dispose = () => {
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const m = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(m)) m.forEach((x) => x.dispose());
      else m?.dispose();
    });
  };

  return {
    group,
    dough: dough.mesh,
    glaze: glaze.mesh,
    toppings: tops.mesh,
    drizzle: tops.drizzle,
    instances: tops.instances,
    uSpread: glaze.uSpread,
    friedColors: dough.fried,
    rawColors: dough.raw,
    dispose,
  };
}

/** Soft contact shadow drawn into a canvas texture — cheap and always soft. */
export function buildShadow(color = "#3a1c12", opacity = 0.42) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const rgb = parseInt(color.slice(1), 16);
  const rr = (rgb >> 16) & 255;
  const gg = (rgb >> 8) & 255;
  const bb = rgb & 255;
  g.addColorStop(0, `rgba(${rr},${gg},${bb},${opacity})`);
  g.addColorStop(0.42, `rgba(${rr},${gg},${bb},${opacity * 0.75})`);
  g.addColorStop(0.7, `rgba(${rr},${gg},${bb},${opacity * 0.18})`);
  g.addColorStop(0.86, `rgba(${rr},${gg},${bb},0)`);
  g.addColorStop(1, `rgba(${rr},${gg},${bb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.6),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.36;
  mesh.renderOrder = -1;
  return mesh;
}

/** Studio lighting shared by every donut renderer. */
export function setupStudio(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const pmrem = new THREE.PMREMGenerator(renderer);
  // Lazy import keeps RoomEnvironment out of the server bundle path.
  return import("three/examples/jsm/environments/RoomEnvironment.js").then(({ RoomEnvironment }) => {
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.75;

    const key = new THREE.DirectionalLight(0xfff0e0, 2.1);
    key.position.set(-3, 5, 3.5);
    const rim = new THREE.DirectionalLight(0xffc4d4, 1.3);
    rim.position.set(3.5, 2, -4);
    const fill = new THREE.HemisphereLight(0xfff6f0, 0x8a4a3a, 0.55);
    scene.add(key, rim, fill);
    pmrem.dispose();
    return env;
  });
}
