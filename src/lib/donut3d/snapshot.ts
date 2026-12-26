"use client";

import * as THREE from "three";
import { buildDonut, buildShadow, DETAIL_LOW, setupStudio } from "./model";
import { lookFor } from "./looks";
import { hashString } from "./noise";

// One offscreen WebGL renderer turns every catalogue donut into a real 3D render.
// Pages can show dozens of donuts without opening dozens of WebGL contexts.

const SIZE = 512;

interface Job {
  key: string;
  paletteId: string;
  variant?: string;
  resolve: (url: string) => void;
  reject: (e: unknown) => void;
}

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let ready: Promise<unknown> | null = null;
const cache = new Map<string, Promise<string>>();
const queue: Job[] = [];
let pumping = false;
const compiled = new Set<string>();

function init() {
  if (ready) return ready;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(SIZE, SIZE, false);
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 3.45, 5.35);
  camera.lookAt(0, -0.12, 0);
  scene.add(buildShadow("#3a1c12", 0.34));
  ready = setupStudio(renderer, scene);
  return ready;
}

/** Yield one frame between renders so scrolling and input stay smooth. */
function nextFrame(): Promise<void> {
  return new Promise((r) => (document.hidden ? setTimeout(r, 0) : requestAnimationFrame(() => r())));
}

async function pump() {
  if (pumping) return;
  pumping = true;
  try {
    await init();
    while (queue.length) {
      const job = queue.shift()!;
      try {
        await nextFrame();
        const look = lookFor(job.paletteId, job.variant);
        const model = buildDonut(look, DETAIL_LOW);
        const h = hashString(job.key);
        model.group.rotation.y = ((h % 360) / 360) * Math.PI * 2;
        model.group.rotation.z = (((h >> 9) % 100) / 100 - 0.5) * 0.16;
        scene!.add(model.group);
        // Wait for shader programs the first time each topping type appears,
        // so early renders are never blank. Later ones reuse the programs.
        if (!compiled.has(look.topping)) {
          await renderer!.compileAsync(scene!, camera!);
          compiled.add(look.topping);
        }
        renderer!.render(scene!, camera!);
        // toBlob snapshots the canvas now and encodes off the critical path.
        renderer!.domElement.toBlob(
          (blob) => (blob ? job.resolve(URL.createObjectURL(blob)) : job.reject(new Error("Donut render produced no image"))),
          "image/webp",
          0.9,
        );
        scene!.remove(model.group);
        model.dispose();
      } catch (e) {
        job.reject(e);
      }
    }
  } finally {
    pumping = false;
  }
}

let webgl: boolean | null = null;

/** Checked once per session; the probe context is released right away. */
export function supportsWebGL(): boolean {
  if (webgl !== null) return webgl;
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

/** Returns an object URL for a rendered donut, rendering it once per session. */
export function getDonutImage(paletteId: string, variant?: string): Promise<string> {
  const key = `${paletteId}|${variant ?? ""}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const p = new Promise<string>((resolve, reject) => {
    queue.push({ key, paletteId, variant, resolve, reject });
  });
  cache.set(key, p);
  void pump();
  return p;
}
