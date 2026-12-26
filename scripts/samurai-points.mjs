// Turns the hero artwork into a point cloud (public/art/samurai.bin) for the WebGL scene.
// Layout: [x: uint16, y: uint16, brightness: uint16] per point, in random order so any prefix is a fair sample.
import fs from "node:fs";
import sharp from "sharp";

const TOTAL = 26000;
const { data, info } = await sharp("public/banner-light.jpg").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;

// Silhouette traced on a 4x crop whose origin is (1030, 160) in the artwork.
const outline = "335,440 310,478 318,490 270,490 225,515 190,555 165,610 138,665 150,690 150,720 165,760 185,785 140,815 118,850 125,885 165,900 200,910 240,930 310,925 380,910 480,905 560,890 600,912 700,908 780,905 860,900 940,900 1000,912 1025,900 1050,890 1020,845 960,815 860,797 790,792 735,800 715,770 695,730 680,700 692,665 685,630 808,90 803,72 792,68 778,88 640,570 625,550 590,520 530,495 520,465 505,430 530,418 505,395 500,360 470,325 435,315 390,330 368,365 355,385"
  .split(" ")
  .map((p) => p.split(",").map(Number))
  .map(([x, y]) => [x / 4 + 1030, y / 4 + 160]);
const inside = (x, y) => {
  let hit = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, yi] = outline[i];
    const [xj, yj] = outline[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

let seed = 7;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const at = (x, y) => {
  const i = ((y | 0) * W + (x | 0)) * 3;
  return [data[i], data[i + 1], data[i + 2]];
};

const points = [];
const figure = TOTAL * 0.68;
while (points.length < figure) {
  const x = 1055 + random() * 245;
  const y = 174 + random() * 220;
  if (!inside(x, y)) continue;
  const [r, g, b] = at(x, y);
  const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  if (random() < light ** 1.7) points.push([x, y, 0.35 + light * 0.65]);
}
while (points.length < TOTAL) {
  const x = 4 + random() * (W - 8);
  const y = 215 + random() * (H - 222);
  if (inside(x, y)) continue;
  const [r, g, b] = at(x, y);
  const petal = r > 215 && g > 200 && b > 170 && b < 246; // cream: flowers and the far hillside
  const hill = petal && y < 345;
  if (petal && random() < (hill ? 0.1 : 0.9)) points.push([x, y, hill ? 0.28 : 0.75]);
}
for (let i = points.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [points[i], points[j]] = [points[j], points[i]];
}
const out = new Uint16Array(TOTAL * 3);
points.forEach(([x, y, b], i) => out.set([(x / W) * 65535, (y / H) * 65535, b * 65535], i * 3));
fs.writeFileSync("public/art/samurai.bin", Buffer.from(out.buffer));
console.log(`${TOTAL} points, ${out.byteLength} bytes`);
