// Contour lines for the site's terrain drawings, computed at build time.
// Each hill is a stack of closed, slightly wobbly rings that shrink toward a
// summit. The output is deterministic: the same seed draws the same map, so
// the hero drawing and /terrain.svg never shift between builds.

export interface Hill {
  // Summit position and outer radii, in viewBox units.
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  // Rotation of the hill's long axis, in degrees.
  rotate?: number;
  // Number of rings from foot to summit.
  levels: number;
  seed: number;
}

// Small seeded PRNG (mulberry32).
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

// A closed Catmull-Rom curve through the points, written as cubic Beziers.
function closedCurve(pts: [number, number][]) {
  const n = pts.length;
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${r1(c1x)} ${r1(c1y)} ${r1(c2x)} ${r1(c2y)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + 'Z';
}

// One path per ring. Index 0 is the foot of the hill, the last is the summit.
export function contours(hill: Hill, points = 28): string[] {
  const rand = rng(hill.seed);
  // Three harmonics give each hill its own outline; the phases drift a little
  // per ring so neighbouring lines never run perfectly parallel.
  const harmonics = [2, 3, 5].map((m) => ({
    m,
    amp: (0.05 + rand() * 0.07) / (m / 2),
    phase: rand() * Math.PI * 2,
    drift: (rand() - 0.5) * 0.5,
  }));
  const rot = ((hill.rotate ?? 0) * Math.PI) / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);

  const rings: string[] = [];
  for (let k = 0; k < hill.levels; k++) {
    // Rings bunch up toward the summit, as on a steep slope.
    const s = Math.pow(1 - k / hill.levels, 1.15);
    const pts: [number, number][] = [];
    for (let j = 0; j < points; j++) {
      const t = (j / points) * Math.PI * 2;
      let w = 1;
      for (const h of harmonics) w += h.amp * Math.sin(h.m * t + h.phase + h.drift * k);
      const x = Math.cos(t) * hill.rx * s * w;
      const y = Math.sin(t) * hill.ry * s * w;
      pts.push([hill.cx + x * cos - y * sin, hill.cy + x * sin + y * cos]);
    }
    rings.push(closedCurve(pts));
  }
  return rings;
}

// The map behind page heads and the footer: a 1200x800 field of hills.
export const field: Hill[] = [
  { cx: 860, cy: 250, rx: 520, ry: 360, rotate: -18, levels: 15, seed: 7 },
  { cx: 240, cy: 640, rx: 300, ry: 220, rotate: 24, levels: 9, seed: 21 },
  { cx: 1160, cy: 760, rx: 260, ry: 200, rotate: 8, levels: 7, seed: 42 },
];
