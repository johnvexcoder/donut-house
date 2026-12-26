"use client";

import * as THREE from "three";
import { buildDonut, buildShadow, DETAIL_HIGH, DETAIL_LOW, setupStudio, type DonutModel } from "./model";
import { buildBox, type BoxModel } from "./box";
import { lookFor } from "./looks";
import { rng } from "./noise";

export interface DonutSceneOptions {
  flavor: string;
  /** drag to spin, hover to tilt */
  interactive?: boolean;
  autoRotate?: boolean;
  reducedMotion?: boolean;
  /** start with the glaze poured (false = pour in on load) */
  startPoured?: boolean;
  shadowColor?: string;
  /** element that receives hover parallax; defaults to the container */
  hoverTarget?: HTMLElement | null;
  /** Extra room around the box when it is shown (1 = tight). */
  boxFit?: number;
  onReady?: () => void;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const BASE_Y = -0.36; // floor the donut rests on
const IN_BOX = 0.86; // donut scale once boxed
const DONUT_FIT = 1.62;
const FILLER_FLAVORS = ["galaxy", "chocolate", "pistachio", "birthday", "caramel", "matcha", "cookies", "ube", "lemon", "raspberry", "vanilla"];

type Phase = { kind: "idle" } | { kind: "retract"; t: number; next: string } | { kind: "pour"; t: number };

/**
 * One live, lit, interactive donut. Handles flavor swaps (glaze retracts, the new
 * glaze pours from the crest, toppings fall and settle) and a scripted
 * "made from scratch" sequence driven by scroll progress.
 */
export class DonutScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private stage = new THREE.Group(); // tilt / hover
  private spinner = new THREE.Group(); // spin around Y
  private model: DonutModel | null = null;
  private opts: Required<Omit<DonutSceneOptions, "hoverTarget" | "onReady">> & Pick<DonutSceneOptions, "hoverTarget" | "onReady">;
  private last = 0;
  private elapsed = 0;
  private raf = 0;
  private visible = true;
  private disposed = false;
  private phase: Phase = { kind: "idle" };
  private toppingT = 1; // 0..1 fall progress
  private drizzleT = 1;
  private delays: number[] = [];
  private spinVel = 0.35;
  private dragging = false;
  private lastX = 0;
  private hover = new THREE.Vector2();
  private hoverSmooth = new THREE.Vector2();
  private squash = 0;
  private hop = 0;
  private process: number | null = null;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  private cleanup: (() => void)[] = [];
  private tmpM = new THREE.Matrix4();
  private tmpV = new THREE.Vector3();
  private tmpS = new THREE.Vector3();
  private shadow: THREE.Mesh;
  private fitR = DONUT_FIT;
  private elev = 0.5;
  private look = new THREE.Vector3(0, -0.05, 0);
  // Boxing (process step 5)
  private box: BoxModel | null = null;
  private boxSize = 6;
  private fillers: DonutModel[] = [];
  private fillerBuilding = false;
  private fillT = 0;
  private animStart = 0;
  private animUntil = 0;
  private fillerFlavors = FILLER_FLAVORS;
  private fillerGen = 0;
  // Size option (mini / regular / large)
  private sizeTarget = 1;
  private sizeNow = 1;

  constructor(container: HTMLElement, options: DonutSceneOptions) {
    this.container = container;
    this.opts = {
      interactive: true,
      autoRotate: true,
      reducedMotion: false,
      startPoured: true,
      shadowColor: "#3a1c12",
      ...options,
      // An option passed as undefined must not wipe out its default.
      boxFit: options.boxFit ?? 1,
    };

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    const canvas = this.renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "pan-y";
    container.appendChild(canvas);

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    this.scene.add(this.stage);
    this.stage.add(this.spinner);
    this.shadow = buildShadow(this.opts.shadowColor, 0.4);
    this.stage.add(this.shadow);
    this.stage.rotation.x = 0.06;

    void setupStudio(this.renderer, this.scene).then(() => {
      if (this.disposed) return;
      this.mount(this.opts.flavor, this.opts.startPoured || this.opts.reducedMotion);
      if (this.process !== null) this.setProcess(this.process);
      this.opts.onReady?.();
    });

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.loop();
    });
    this.io.observe(container);
    this.resize();

    if (this.opts.interactive) this.bindPointer();
    this.last = performance.now();
    this.loop();
  }

  private mount(flavor: string, poured: boolean) {
    if (this.model) {
      this.spinner.remove(this.model.group);
      this.model.dispose();
    }
    const look = lookFor(flavor);
    this.model = buildDonut(look, DETAIL_HIGH);
    this.spinner.add(this.model.group);
    const r = rng(look.seed + 5);
    this.delays = this.model.instances.map((inst) => inst.spread * 0.35 + r() * 0.4);
    if (poured) {
      this.model.uSpread.value = 1.0001;
      this.toppingT = 1;
      this.drizzleT = 1;
      this.phase = { kind: "idle" };
    } else {
      this.model.uSpread.value = 0;
      this.toppingT = 0;
      this.drizzleT = 0;
      this.phase = { kind: "pour", t: 0 };
    }
    this.applyToppings();
  }

  setFlavor(flavor: string) {
    if (flavor === this.opts.flavor && this.model) return;
    this.opts.flavor = flavor;
    if (!this.model) return; // will mount when studio is ready
    if (this.process !== null) {
      // Scripted scenes swap instantly and re-apply their pose.
      this.mount(flavor, true);
      this.setProcess(this.process);
      return;
    }
    if (this.opts.reducedMotion) {
      this.mount(flavor, true);
      this.renderOnce();
      return;
    }
    this.phase = { kind: "retract", t: 0, next: flavor };
    this.spinVel += 2.4;
    this.loop();
  }

  /** p in [0, 5]: proof, fry, glaze, finish, box. */
  setProcess(p: number) {
    this.process = p;
    if (!this.model) return;
    if (p > 2.4) this.buildFillers();
    const m = this.model;
    const proof = clamp01(p);
    const fry = clamp01(p - 1);
    const glaze = clamp01(p - 2);
    const finish = clamp01(p - 3);

    const s = 0.78 + 0.22 * easeOut(proof);
    m.group.scale.set(s, 0.7 + 0.3 * easeOut(proof), s);

    const col = m.dough.geometry.getAttribute("color") as THREE.BufferAttribute;
    const arr = col.array as Float32Array;
    const f = easeOut(fry);
    for (let i = 0; i < arr.length; i++) arr[i] = m.rawColors[i] + (m.friedColors[i] - m.rawColors[i]) * f;
    col.needsUpdate = true;
    const dm = m.dough.material as THREE.MeshStandardMaterial;
    dm.roughness = 0.9 - 0.14 * f;

    m.uSpread.value = glaze >= 1 ? 1.0001 : easeOut(glaze);
    m.glaze.visible = glaze > 0;
    this.toppingT = finish;
    this.drizzleT = finish;
    this.applyToppings();
    this.applyBoxing(clamp01(p - 4));
    this.renderOnce();
  }

  /** Box size for the final step: 4, 6 or 12. */
  setBoxSize(n: number) {
    if (n === this.boxSize) return;
    this.boxSize = n;
    if (this.box) {
      this.fillers.forEach((f) => f.group.parent?.remove(f.group));
      this.spinner.remove(this.box.group);
      this.box.dispose();
      this.box = null;
    }
    const b = this.process === null ? 0 : clamp01(this.process - 4);
    if (b >= 0.99 && !this.opts.reducedMotion) {
      this.animStart = performance.now();
      this.animUntil = this.animStart + 1300;
      this.fillT = 0;
      this.applyBoxing(b);
      this.loop();
    } else {
      this.applyBoxing(b);
    }
    this.renderOnce();
  }

  /** Donut size multiplier; eases to the new size with a little bounce. */
  setSize(scale: number) {
    if (scale === this.sizeTarget) return;
    this.sizeTarget = scale;
    // Leave room for the large size.
    if (this.process === null && this.fitR === DONUT_FIT) this.setFrame(DONUT_FIT * 1.12, 0.5, 0, -0.05, 0);
    if (this.opts.reducedMotion || !this.model) this.sizeNow = scale;
    this.hop = Math.max(this.hop, 0.6);
    this.loop();
  }

  /** Flavors for the other slots in the box (repeats to fill). */
  setFillerFlavors(flavors: string[]) {
    const list = Array.from({ length: FILLER_FLAVORS.length }, (_, i) => flavors[i % flavors.length]);
    if (list.join() === this.fillerFlavors.join()) return;
    this.fillerFlavors = list;
    this.fillerGen++;
    this.fillers.forEach((f) => {
      f.group.parent?.remove(f.group);
      f.dispose();
    });
    this.fillers = [];
    this.fillerBuilding = false;
    if (this.process !== null && this.process > 2.4) {
      this.animStart = performance.now();
      this.animUntil = this.animStart + 1300;
      this.fillT = 0;
      this.buildFillers();
      this.loop();
    }
  }

  private buildFillers() {
    if (this.fillerBuilding || this.fillers.length >= this.fillerFlavors.length) return;
    this.fillerBuilding = true;
    const gen = this.fillerGen;
    const step = () => {
      if (this.disposed || gen !== this.fillerGen) return;
      const flavor = this.fillerFlavors[this.fillers.length];
      const f = buildDonut(lookFor(flavor), DETAIL_LOW);
      f.group.scale.setScalar(IN_BOX);
      f.group.rotation.y = this.fillers.length * 2.4;
      f.group.visible = false;
      this.fillers.push(f);
      if (this.process !== null && this.process > 4) {
        this.applyBoxing(clamp01(this.process - 4));
        this.renderOnce();
      }
      if (this.fillers.length < this.fillerFlavors.length) requestAnimationFrame(step);
      else this.fillerBuilding = false;
    };
    requestAnimationFrame(step);
  }

  private applyBoxing(b: number) {
    const m = this.model;
    if (!m) return;
    const shadowMat = this.shadow.material as THREE.MeshBasicMaterial;

    if (b <= 0) {
      if (this.box) this.box.group.visible = false;
      m.group.position.set(0, 0, 0);
      shadowMat.opacity = 1;
      this.spinner.rotation.y = 0;
      this.setFrame(DONUT_FIT, 0.5, 0, -0.05, 0);
      return;
    }

    if (!this.box) {
      this.box = buildBox(this.boxSize);
      this.spinner.add(this.box.group);
    }
    const box = this.box;
    box.group.visible = true;

    // Box rises in from below, lid already open.
    const rise = easeOut(clamp01(b / 0.4));
    box.group.position.y = BASE_Y - (1 - rise) * 4.5;

    // The finished donut arcs over and settles into its slot.
    const hop = easeInOut(clamp01((b - 0.2) / 0.5));
    const slot = box.slots[box.heroSlot];
    const restY = BASE_Y + 0.3 * IN_BOX;
    m.group.position.set(slot.x * hop, lerp(0, restY, hop) + Math.sin(hop * Math.PI) * 1.3, slot.z * hop);
    m.group.scale.setScalar(lerp(1, IN_BOX, hop));
    shadowMat.opacity = 1 - clamp01(b * 2.2);

    // The rest of the box fills up.
    if (performance.now() > this.animUntil) this.fillT = clamp01((b - 0.55) / 0.45);
    this.applyFillers();

    const cam = easeInOut(clamp01(b / 0.65));
    this.spinner.rotation.y = -0.22 * cam;
    const fit = Math.max(box.width / 2 + 1.2, box.depth * 0.66 + 1.5) * this.opts.boxFit;
    this.setFrame(lerp(DONUT_FIT, fit, cam), lerp(0.5, 0.74, cam), 0, lerp(-0.05, 0.75, cam), lerp(0, -box.depth * 0.2, cam));
  }

  private applyFillers() {
    const box = this.box;
    if (!box) return;
    let k = 0;
    for (let i = 0; i < box.slots.length; i++) {
      if (i === box.heroSlot) continue;
      const f = this.fillers[k];
      const order = k;
      k++;
      if (!f) continue;
      if (f.group.parent !== box.group) box.group.add(f.group);
      const t = clamp01((this.fillT - order * 0.045) / 0.4);
      f.group.visible = t > 0;
      const slot = box.slots[i];
      f.group.position.set(slot.x, 0.3 * IN_BOX + (1 - easeIn(t)) * 3.4, slot.z);
    }
    // Donuts beyond this box size wait off-stage.
    for (let j = k; j < this.fillers.length; j++) {
      this.fillers[j].group.visible = false;
    }
  }

  private setFrame(fit: number, elev: number, lx: number, ly: number, lz: number) {
    this.fitR = fit;
    this.elev = elev;
    this.look.set(lx, ly, lz);
    this.frame();
  }

  private applyToppings() {
    const m = this.model;
    if (!m) return;
    if (m.toppings) {
      for (let i = 0; i < m.instances.length; i++) {
        const inst = m.instances[i];
        const t = clamp01((this.toppingT - this.delays[i] * 0.9) / 0.35);
        const drop = (1 - easeIn(t)) * 1.6;
        this.tmpV.copy(inst.position);
        this.tmpV.y += drop;
        this.tmpS.copy(inst.scale).multiplyScalar(t > 0 ? 1 : 0);
        this.tmpM.compose(this.tmpV, inst.quaternion, this.tmpS);
        m.toppings.setMatrixAt(i, this.tmpM);
      }
      m.toppings.instanceMatrix.needsUpdate = true;
    }
    if (m.drizzle) {
      const total = m.drizzle.geometry.index ? m.drizzle.geometry.index.count : 0;
      const n = Math.floor((total / 6) * easeOut(clamp01(this.drizzleT))) * 6;
      m.drizzle.geometry.setDrawRange(0, n);
      m.drizzle.visible = n > 0;
    }
  }

  private bindPointer() {
    const el = this.renderer.domElement;
    const hoverEl = this.opts.hoverTarget ?? this.container;
    const down = (e: PointerEvent) => {
      this.dragging = true;
      this.lastX = e.clientX;
      this.squash = 1;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (this.dragging) {
        const dx = e.clientX - this.lastX;
        this.lastX = e.clientX;
        this.spinner.rotation.y += dx * 0.012;
        this.spinVel = dx * 0.6;
      }
    };
    const up = (e: PointerEvent) => {
      this.dragging = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    const hover = (e: PointerEvent) => {
      const r = hoverEl.getBoundingClientRect();
      this.hover.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => this.hover.set(0, 0);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    hoverEl.addEventListener("pointermove", hover);
    hoverEl.addEventListener("pointerleave", leave);
    el.style.cursor = "grab";
    this.cleanup.push(() => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      hoverEl.removeEventListener("pointermove", hover);
      hoverEl.removeEventListener("pointerleave", leave);
    });
  }

  private resize() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.frame();
    this.renderOnce();
  }

  /** Keep the subject in frame whatever the box shape. */
  private frame() {
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const dist = Math.max((this.fitR * 0.95) / half, (this.fitR * 1.06) / (half * this.camera.aspect));
    this.camera.position.set(this.look.x, this.look.y + Math.sin(this.elev) * dist, this.look.z + Math.cos(this.elev) * dist);
    this.camera.lookAt(this.look);
    this.camera.updateProjectionMatrix();
  }

  private renderOnce() {
    if (!this.disposed) this.renderer.render(this.scene, this.camera);
  }

  private loop = () => {
    cancelAnimationFrame(this.raf);
    // Scroll-driven scenes render on demand from setProcess instead of every frame.
    if (this.disposed || !this.visible || (this.process !== null && performance.now() > this.animUntil)) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.elapsed += dt;
    this.tick(dt);
    this.renderer.render(this.scene, this.camera);
  };

  private tick(dt: number) {
    const rm = this.opts.reducedMotion;
    const m = this.model;

    if (m && this.phase.kind === "retract") {
      this.phase.t += dt / 0.28;
      const t = clamp01(this.phase.t);
      m.uSpread.value = 1 - easeIn(t);
      this.toppingT = 0;
      this.drizzleT = 1 - t;
      if (m.toppings) m.toppings.visible = t < 0.5;
      this.applyToppings();
      if (t >= 1) {
        this.mount(this.phase.next, false);
        this.hop = 1;
      }
    } else if (m && this.phase.kind === "pour") {
      this.phase.t += dt;
      const pour = clamp01(this.phase.t / 0.8);
      m.uSpread.value = pour >= 1 ? 1.0001 : easeOut(pour);
      this.toppingT = clamp01((this.phase.t - 0.45) / 0.9);
      this.drizzleT = clamp01((this.phase.t - 0.55) / 0.9);
      this.applyToppings();
      if (this.phase.t > 1.6) this.phase = { kind: "idle" };
    }

    if (this.process !== null) {
      // Size change inside the box: drop the new set of donuts in.
      this.fillT = clamp01((performance.now() - this.animStart) / 1100);
      this.applyFillers();
      return;
    }

    // Spin: auto-rotate with inertia from drags.
    if (!this.dragging) {
      const target = this.opts.autoRotate && !rm ? 0.35 : 0;
      this.spinVel += (target - this.spinVel) * Math.min(1, dt * 1.6);
      this.spinner.rotation.y += this.spinVel * dt;
    }

    // Hover parallax tilt.
    this.hoverSmooth.lerp(this.hover, Math.min(1, dt * 4));
    this.stage.rotation.x = 0.06 + this.hoverSmooth.y * 0.18;
    this.stage.rotation.z = -this.hoverSmooth.x * 0.14;

    // Squash on press, hop on flavor change.
    this.squash = Math.max(0, this.squash - dt * 3.2);
    this.hop = Math.max(0, this.hop - dt * 1.6);
    const sq = Math.sin(this.squash * Math.PI) * 0.08;
    this.sizeNow += (this.sizeTarget - this.sizeNow) * Math.min(1, dt * 7);
    const sz = this.sizeNow;
    this.spinner.scale.set(sz * (1 + sq), sz * (1 - sq * 1.4), sz * (1 + sq));
    const time = this.elapsed;
    // Keep the donut resting on the floor whatever its size.
    this.spinner.position.y = BASE_Y * (1 - sz) + (rm ? 0 : Math.sin(time * 1.1) * 0.05) + Math.sin(this.hop * Math.PI) * 0.22;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.io.disconnect();
    this.cleanup.forEach((f) => f());
    this.model?.dispose();
    this.box?.dispose();
    this.fillers.forEach((f) => f.dispose());
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose?.();
      const mat = mesh.material as THREE.Material | undefined;
      if (mat && "map" in mat) (mat as THREE.MeshBasicMaterial).map?.dispose();
      mat?.dispose?.();
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
