// Chaque formation place le robot i : position, orientation, échelle, bras, couleur.
import { Vector3, Quaternion, Euler, Color, Matrix4 } from 'three';
export const N = 64;
const TAU = Math.PI * 2;
const h = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const E = new Euler(), M = new Matrix4(), X = new Vector3(), Y = new Vector3(), Z = new Vector3();
const face = (q, yaw) => q.setFromEuler(E.set(0, yaw, 0));
// Debout selon « up », visage tourné vers « fwd »
const stand = (q, up, fwd) => {
  Y.copy(up).normalize(); X.crossVectors(Y, fwd).normalize(); Z.crossVectors(X, Y);
  q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
};
const C = (s) => new Color(s);
const WHITE = C('#fffaf3'), INK = C('#1d2a27');
export const GROUPS = ['#ff7a45', '#ffd23f', '#6fe3ff', '#ff9ec4', '#7df0a5'];
const G = GROUPS.map(C), WHEEL = ['#e8372c', '#ffffff', '#0a7f78', '#ff7a1a', '#1c3f94', '#ffffff', '#e0407b', '#16924f'].map(C);
const GREENS = ['#d8e5dc', '#9be9a8', '#40c463', '#30a14e', '#5ee38f'].map(C);

// Répartit les robots le long de tracés, à pas constant
function strokes(paths) {
  const segs = []; let L = 0;
  for (const p of paths) for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    segs.push([p[i - 1], p[i], L, l]); L += l;
  }
  return Array.from({ length: N }, (_, i) => {
    const d = ((i + .5) / N) * L; const s = segs.find((s) => d <= s[2] + s[3]) || segs.at(-1);
    const k = (d - s[2]) / s[3];
    return [s[0][0] + (s[1][0] - s[0][0]) * k, s[0][1] + (s[1][1] - s[0][1]) * k];
  });
}
const arc = (cx, cy, rx, ry, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
});
const FLOOR = { target: [0, 0, 0], dir: [0, 1, .5], w: 19, h: 12.5, look: .5 };
// « 8+ », puis une enveloppe (La Poste), puis un histogramme (scoring)
const EIGHT = strokes([arc(-2.6, 2.3, 2, 2.1, -90, 270), arc(-2.6, -2.5, 2.6, 2.7, 90, 450), [[2.6, 0], [7.2, 0]], [[4.9, 2.2], [4.9, -2.2]]]);
const LETTER = strokes([[[-7, 4.3], [7, 4.3], [7, -4.3], [-7, -4.3], [-7, 4.3]], [[-6.2, 3.5], [0, -.7], [6.2, 3.5]]]);
const CHART = [4, 6, 9, 12, 15, 18].flatMap((n, c) => Array.from({ length: n }, (_, k) => [(c - 2.5) * 2.7 + (k % 2 - .5) * .95, -4.4 + (k >> 1) * 1.1, c]));
const flat = (pts, color) => ({ ...FLOOR, at(i, t, o) {
  const p = pts[i]; o.p.set(p[0], 0, -p[1]); face(o.q, 0); o.s = .95; o.arm = .1; o.c.copy(color(p));
  o.hop = Math.max(0, Math.sin(t * 2.6 - p[0] * .45)) ** 8 * .7;
} });

// Une silhouette par besoin : bulle, boucle, fenêtre, point d'interrogation
const OFFER = [
  strokes([[[-6.4, 4.4], [6.4, 4.4], [6.4, -2.2], [-.8, -2.2], [-3.6, -4.9], [-3.6, -2.2], [-6.4, -2.2], [-6.4, 4.4]], ...[-3, 0, 3].map((x) => [[x - .7, 1.1], [x + .7, 1.1]])]),
  strokes([arc(0, 0, 5, 4.6, 168, 22), arc(0, 0, 5, 4.6, 348, 202), [[3, 1.5], [4.7, 1.6], [5.9, 3.3]], [[-3, -1.5], [-4.7, -1.6], [-5.9, -3.3]]]),
  strokes([[[-7, 4.6], [7, 4.6], [7, -4.6], [-7, -4.6], [-7, 4.6]], [[-6.2, 2.7], [6.2, 2.7]], [[-3.6, -3.4], [-3.6, -.6]], [[0, -3.4], [0, .6]], [[3.6, -3.4], [3.6, 1.5]]]),
  strokes([[...arc(0, 2.2, 2.9, 2.7, 175, -55), [.1, -1.2], [.1, -2.4]], [[-.3, -4.6], [.9, -4.6]]]),
];
export const offer = { from: 0, to: 0, k: 1 };
export const wheel = { a: 0, v: 0 };
export const STEPS = [{ x: -5.3, h: .9 }, { x: 0, h: 2.3 }, { x: 5.3, h: 3.7 }];
export const HUBS = [{ x: -6.3, z: -3 }, { x: 6.3, z: -3 }, { x: -5.6, z: 3.8 }, { x: 5.6, z: 3.8 }];
export const HUBC = ['#1c3f94', '#e8432c', '#0b6f6b', '#f2a900'];
const HC = HUBC.map(C);
export const ARCHES = [-7.5, -2.5, 2.5, 7.5];
const LOOKZ = new Vector3(0, 0, 1), up = new Vector3(), v = new Vector3();

const onStep = (count) => (i, t, o) => {
  const s = i < 14 ? 0 : i < 36 ? 1 : 2;
  const base = [0, 14, 36][s], k = i - base, cols = s === 2 ? 7 : s === 1 ? 6 : 5;
  const live = s < count;
  const sx = s === 2 ? .7 : .8, rows = [3, 4, 4][s];
  o.p.set(STEPS[s].x + ((k % cols) - (cols - 1) / 2) * sx, live ? STEPS[s].h : STEPS[s].h + 14, ((rows - 1) / 2 - Math.floor(k / cols)) * 1.15);
  face(o.q, 0); o.s = live ? .82 : 0; o.arm = s === count - 1 ? 2.5 + Math.sin(t * 7 + i) * .3 : .15;
  o.c.copy(s === 0 ? C1 : s === 1 ? C2 : WHITE);
};
const OC = ['#e8432c', '#1c3f94', '#0b7a70', '#1d2a27'].map(C);
const C1 = C('#1c3f94'), C2 = C('#e8432c');

export const F = {
  crowd: {
    target: [0, 1.1, 0], dir: [0, .22, 1], w: 20, h: 4.6, look: 1, wide: true,
    at(i, t, o) {
      const row = i % 4, n = Math.floor(i / 4);
      o.p.set((n - 7.5) * 1.32 + (row % 2 ? .66 : 0) - .33 + (h(i) - .5) * .35, 0, 1.9 - row * 1.25 + (h(i + 90) - .5) * .4);
      face(o.q, -o.p.x * .025); o.s = 1 + h(i + 5) * .16; o.arm = h(i + 7) > .82 ? 2.6 + Math.sin(t * 6 + i) * .35 : .12;
      o.c.copy(h(i + 31) > .84 ? INK : WHITE);
    },
  },
  pipeline: {
    target: [0, 1.6, 0], dir: [-.42, .5, 1], w: 21.5, h: 9.5, look: .15,
    at(i, t, o) {
      const lane = i % 4, L = 22; let x = ((i >> 2) / 16 * L + t * 1.35 + lane * .55) % L - L / 2;
      o.p.set(x, 0, (lane - 1.5) * 1.15); face(o.q, Math.PI / 2);
      o.s = .92 * Math.max(0, Math.min(1, (L / 2 - Math.abs(x)) * .9)); o.arm = 2.95; o.walk = 1;
      o.c.copy(x < -7.5 ? WHITE : x < -2.5 ? G[0] : x < 2.5 ? G[1] : x < 7.5 ? G[2] : G[4]); o.cargo = 1;
    },
  },
  offer: { ...FLOOR, at(i, t, o) {
    const a = OFFER[offer.from][i], b = OFFER[offer.to][i], k = Math.min(1, Math.max(0, offer.k * 1.5 - h(i + 60) * .5)), e = k * k * (3 - 2 * k);
    const x = a[0] + (b[0] - a[0]) * e, z = a[1] + (b[1] - a[1]) * e;
    o.p.set(x, 0, -z); face(o.q, 0); o.s = .95; o.arm = .1 + Math.sin(e * Math.PI) * 2.4; o.c.copy(OC[offer.from]).lerp(OC[offer.to], e);
    o.hop = Math.sin(e * Math.PI) * 2.2 + Math.max(0, Math.sin(t * 2.6 - x * .45)) ** 8 * .7;
  } },
  eight: flat(EIGHT, (p) => (p[0] > 1.5 ? C2 : INK)),
  letter: flat(LETTER, (p) => (Math.abs(p[0]) < 6.6 && p[1] > -3.9 && p[1] < 3.9 ? G[1] : WHITE)),
  chart: flat(CHART, (p) => (p[2] === 5 ? G[0] : p[2] > 2 ? G[2] : WHITE)),
  stairs: { target: [0, 2.6, 0], dir: [.3, .2, 1], w: 19, h: 9.5, look: .8, at(i, t, o) { onStep(3)(i, t, o); o.cap = 1; } },
  planet: {
    target: [0, 4.4, 0], dir: [0, .12, 1], w: 11.4, h: 11.4, look: .25,
    at(i, t, o) {
      const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996 + t * .22;
      up.set(Math.cos(a) * r, y, Math.sin(a) * r); v.set(-Math.sin(a), 0, Math.cos(a));
      o.p.copy(up).multiplyScalar(3.5); o.p.y += 4.4; stand(o.q, up, v);
      o.s = .84; o.arm = .3; o.walk = .7; o.c.copy(G[i % 5]);
    },
  },
  octopus: {
    target: [0, 4.05, 0], dir: [0, .07, 1], w: 13.2, h: 8.8, look: .3,
    at(i, t, o) {
      // huit bras de huit robots, quatre de chaque côté de la tête
      const side = i % 2 ? 1 : -1, n = (i >> 1) % 4, k = (i >> 3) / 7;
      const a0 = [.3, -.12, -.5, -.86][n], len = [4.6, 4.6, 4.3, 3.7][n];
      let x = [1.35, 1.6, 2.05, 2.5][n], y = [5.6, 5, 4.5, 4.1][n], a = a0;
      for (let j = 0, m = 14 * k; j < m; j++) { // on suit la courbe du bras
        const u = j / 14; a = a0 - Math.sin(u * 3.1) * .55 + u * u * 1.5 + Math.sin(t * 1.9 - u * 3.2 + n * 1.3) * .32 * u;
        x += Math.cos(a) * len / 14; y += Math.sin(a) * len / 14;
      }
      o.p.set(side * x, y, .2 + n * .45); up.set(side * -Math.sin(a), Math.cos(a), .2); o.s = .92 - k * .34;
      stand(o.q, up, LOOKZ); o.arm = 1.2; o.c.copy(i % 3 ? O1 : O2);
    },
  },
  agent: { // un grand agent au centre, des robots qui font la navette avec ses quatre ressources
    target: [0, 1.7, .4], dir: [0, .62, 1], w: 17, h: 12, look: .7,
    at(i, t, o) {
      if (i === 0) { o.p.set(0, 0, 0); face(o.q, 0); o.s = 3.5; o.arm = .5 + Math.sin(t * 2) * .25; o.c.copy(WHITE); return; }
      const j = i - 1, n = j % 4, st = HUBS[n], u = ((j >> 2) / 16 + t * .055) % 1, back = u > .5, k = back ? 2 - u * 2 : u * 2;
      const L = Math.hypot(st.x, st.z), dx = st.x / L, dz = st.z / L, d = 2.5 + k * (L - 3.9), side = back ? .42 : -.42;
      o.p.set(dx * d - dz * side, 0, dz * d + dx * side); face(o.q, Math.atan2(dx, dz) + (back ? Math.PI : 0));
      o.s = .84; o.walk = 1; o.arm = back ? 2.95 : .2; o.cargo = back ? 1 : 0; o.c.copy(HC[n]);
    },
  },
  wheel: {
    target: [0, 5.1, 0], dir: [0, .05, 1], w: 12, h: 12, look: .1,
    at(i, t, o) {
      const out = i < 38, n = out ? 38 : 26, k = out ? i : i - 38, r = out ? 4.45 : 3.1;
      const b = (k + .5) / n * TAU, a = b + wheel.a;
      up.set(Math.cos(a), Math.sin(a), 0); o.p.set(up.x * r, 5.1 + up.y * r, 0);
      stand(o.q, up, LOOKZ); o.s = out ? .84 : .78; o.arm = Math.min(2.8, .3 + Math.abs(wheel.v) * .8);
      o.c.copy(WHEEL[Math.floor(b / TAU * 8) % 8]);
    },
  },
  grid: {
    target: [0, .4, 0], dir: [.75, .95, 1], w: 13.5, h: 10.5, look: .7,
    at(i, t, o) {
      const x = i % 8, z = i >> 3, w = Math.max(0, Math.sin(t * 1.8 - (x + z) * .5));
      o.p.set((x - 3.5) * 1.2, 0, (z - 3.5) * 1.2); face(o.q, .64); o.s = .95; o.arm = .1 + w * 2; o.hop = w ** 4 * .9;
      o.c.copy(GREENS[Math.floor(h(i + 3) * 5)]);
    },
  },
  wave: {
    target: [0, 1.1, 0], dir: [0, .22, 1], w: 20, h: 4.6, look: .6, wide: true,
    at(i, t, o) { F.crowd.at(63 - i, t, o); o.arm = 2.55 + Math.sin(t * 7 + i * 1.7) * .45; o.hop = Math.max(0, Math.sin(t * 3 - o.p.x * .5)) ** 6 * .55; },
  },
};
const O1 = C('#ff7f50'), O2 = C('#ffa27a');
export { h as rand, Quaternion };
