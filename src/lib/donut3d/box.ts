import * as THREE from "three";

// A pink bakery box, opened, seen at a three-quarter angle.

export const CELL = 2.72;
export const WALL_H = 0.72;
const WALL_T = 0.09;
const PAD = 0.22;

export const BOX_LAYOUT: Record<number, [cols: number, rows: number]> = {
  4: [2, 2],
  6: [3, 2],
  12: [4, 3],
};

export interface BoxModel {
  group: THREE.Group;
  lid: THREE.Group;
  slots: THREE.Vector3[];
  /** slot the hero donut drops into */
  heroSlot: number;
  width: number;
  depth: number;
  dispose: () => void;
}

function lidTexture(width: number, depth: number) {
  const px = 128;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * px);
  canvas.height = Math.round(depth * px);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f8c4d1";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Printed sprinkles, scattered like the inside of a bakery box lid.
  const colors = ["#e0365f", "#ffffff", "#f2b25a", "#9b84d6", "#6fae7d"];
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < width * depth * 9; i++) {
    ctx.save();
    ctx.translate(rand() * canvas.width, rand() * canvas.height);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.roundRect(-14, -4, 28, 8, 4);
    ctx.fill();
    ctx.restore();
  }

  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-bagel").trim() || "sans-serif";
  const size = Math.min(canvas.width / 6.2, canvas.height / 2.6);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#3a1c12";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${size}px ${family}`;
  ctx.fillText("Donut House", canvas.width / 2, canvas.height / 2 - size * 0.18);
  ctx.font = `600 ${size * 0.26}px ui-sans-serif, system-ui, sans-serif`;
  ctx.fillText("Fried this morning in Makati", canvas.width / 2, canvas.height / 2 + size * 0.62);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildBox(count: number): BoxModel {
  const [cols, rows] = BOX_LAYOUT[count] ?? BOX_LAYOUT[6];
  const width = cols * CELL + PAD * 2;
  const depth = rows * CELL + PAD * 2;
  const group = new THREE.Group();

  const card = new THREE.MeshStandardMaterial({ color: "#f4b2c3", roughness: 0.86 });
  const cardInner = new THREE.MeshStandardMaterial({ color: "#f9cbd6", roughness: 0.9 });
  const edge = new THREE.MeshStandardMaterial({ color: "#fde9ee", roughness: 0.9 });
  const paper = new THREE.MeshStandardMaterial({ color: "#fffaf5", roughness: 0.55 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, WALL_T, depth), card);
  base.position.y = -WALL_T / 2;
  group.add(base);

  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.5, depth - 0.5), paper);
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.y = 0.004;
  group.add(sheet);

  // [+x, -x, +y, -y, +z, -z]
  const wallMats = [cardInner, cardInner, edge, card, card, cardInner];
  const front = new THREE.Mesh(new THREE.BoxGeometry(width, WALL_H, WALL_T), wallMats);
  front.position.set(0, WALL_H / 2, depth / 2 - WALL_T / 2);
  const backMats = [cardInner, cardInner, edge, card, cardInner, card];
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, WALL_H, WALL_T), backMats);
  back.position.set(0, WALL_H / 2, -depth / 2 + WALL_T / 2);
  const sideMats = (outerPositiveX: boolean) => [outerPositiveX ? card : cardInner, outerPositiveX ? cardInner : card, edge, card, cardInner, cardInner];
  const left = new THREE.Mesh(new THREE.BoxGeometry(WALL_T, WALL_H, depth), sideMats(false));
  left.position.set(-width / 2 + WALL_T / 2, WALL_H / 2, 0);
  const right = new THREE.Mesh(new THREE.BoxGeometry(WALL_T, WALL_H, depth), sideMats(true));
  right.position.set(width / 2 - WALL_T / 2, WALL_H / 2, 0);
  group.add(front, back, left, right);

  // Lid hinged on the back wall, folded open.
  const lid = new THREE.Group();
  lid.position.set(0, WALL_H, -depth / 2);
  const tex = lidTexture(width, depth);
  // The -y face is seen rotated 180° once the lid folds open.
  tex.flipY = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1;
  tex.center.set(0.5, 0.5);
  tex.rotation = Math.PI;
  const lidInner = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(width, WALL_T, depth), [card, card, card, lidInner, edge, edge]);
  lidMesh.position.set(0, WALL_T / 2, depth / 2);
  lid.add(lidMesh);
  lid.rotation.x = -2.2;
  group.add(lid);

  const slots: THREE.Vector3[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      slots.push(new THREE.Vector3(-width / 2 + PAD + CELL * (c + 0.5), 0, -depth / 2 + PAD + CELL * (r + 0.5)));
    }
  }
  const heroSlot = (rows - 1) * cols + Math.floor((cols - 1) / 2);

  const dispose = () => {
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
    });
    [card, cardInner, edge, paper, lidInner].forEach((m) => m.dispose());
    tex.dispose();
  };

  return { group, lid, slots, heroSlot, width, depth, dispose };
}
