import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { F, N, rand, wheel, STEPS, ARCHES, HUBS, HUBC, GROUPS, offer } from './formations.js';
import { sound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const EN = document.documentElement.lang === 'en';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement, canvas = $('#scene');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const secs = $$('[data-f]').map((el) => ({ el, f: F[el.dataset.f], name: el.dataset.f, bg: new T.Color(el.dataset.bg), ink: el.dataset.ink }));
secs.forEach((s) => { s.el.style.setProperty('--sbg', s.el.dataset.bg); s.el.style.color = s.ink; });
$$('.skills button').forEach((b, i) => b.style.setProperty('--c', GROUPS[i]));

// Demande de projet : le message part par WhatsApp ou e-mail, rien n'est stocké
const lead = $('#lead'), say = lead.elements.text;
const message = () => lead.dataset.hello + lead.elements.need.value + (say.value.trim() ? '. ' + say.value.trim() : '.');
lead.addEventListener('submit', (e) => { e.preventDefault(); window.open(lead.action + '?text=' + encodeURIComponent(message()), '_blank', 'noopener'); });
$('#bymail').addEventListener('click', () => { location.href = 'mailto:douimiotmane@gmail.com?subject=' + encodeURIComponent(lead.elements.need.value) + '&body=' + encodeURIComponent(message()); });
$$('input[name=need]', lead).forEach((r, i) => r.addEventListener('change', () => { offer.from = offer.k > .5 ? offer.to : offer.from; offer.to = i; offer.k = calm ? 1 : 0; sound.chirp(i); }));

const soundBtn = $('#sound');
soundBtn.addEventListener('click', () => { sound.set(!sound.on); soundBtn.setAttribute('aria-pressed', sound.on); if (sound.on) sound.chirp(2); });

// Changer de langue sans perdre le chapitre en cours
$('#lang').addEventListener('click', (e) => {
  const here = secs.map((s) => s.el).filter((el) => el.id && el.getBoundingClientRect().top < innerHeight / 2).at(-1);
  if (here && here.id !== 'accueil') e.currentTarget.hash = here.id;
});

/* Le nom : la largeur de chaque lettre réagit au curseur */
const lines = $$('h1 .line').map((l) => {
  l.innerHTML = [...l.textContent].map((c) => `<i>${c}</i>`).join('');
  return { l, base: 100, letters: $$('i', l).map((el) => ({ el, w: 100 })) };
});
// Chaque ligne prend la chasse qui remplit exactement la page
function fitName() {
  for (const L of lines) {
    let a = 50, b = 150; const full = L.l.clientWidth * .985;
    for (let n = 0; n < 9; n++) {
      const m = (a + b) / 2; L.letters.forEach((o) => { o.el.style.fontStretch = m + '%'; });
      L.letters.reduce((x, o) => x + o.el.offsetWidth, 0) > full ? (b = m) : (a = m);
    }
    L.base = a; L.letters.forEach((o) => { o.w = a; });
  }
}
document.fonts.load('900 100px Anybody', 'Otmane').then(fitName); addEventListener('resize', fitName);
function kinetic(mx, my, active) {
  for (const { l, letters, base } of lines) {
    const r = l.getBoundingClientRect(); if (r.bottom < 0) continue;
    const near = active && my < r.bottom + 160 ? 1 : 0;
    const e = letters.map((_, i) => { const c = r.left + (i + .5) / letters.length * r.width; return Math.exp(-(((mx - c) / (r.width * .15)) ** 2)) * near; });
    const avg = e.reduce((a, b) => a + b) / e.length;
    letters.forEach((o, i) => {
      const goal = clamp(base + (e[i] - avg) * 62, 55, 150);
      if (Math.abs(goal - o.w) > .15) { o.w += (goal - o.w) * .14; o.el.style.fontStretch = o.w.toFixed(1) + '%'; }
    });
  }
}

let R;
try { R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); }
catch { root.classList.add('no-gl'); }
if (R) start();

function start() {
  R.toneMapping = T.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 200);
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const sun = new T.DirectionalLight('#fff4e6', 2.3); sun.position.set(-7, 16, 11); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .26 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  /* Le robot, en pièces instanciées */
  const rb = (w, H, d, r, x = 0, y = 0, z = 0) => new RoundedBoxGeometry(w, H, d, 2, r).translate(x, y, z);
  const shell = new T.MeshStandardMaterial({ roughness: .3 });
  const dark = new T.MeshStandardMaterial({ color: '#0c1513', roughness: .12 });
  const lit = new T.MeshBasicMaterial({ color: '#8dffe2', toneMapped: false });
  const inst = (g, m, n = N) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = m === shell; o.receiveShadow = m === shell; o.frustumCulled = false; o.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(o); return o; };
  const body = inst(rb(.6, .52, .46, .16, 0, .42, 0), shell);
  const head = inst(rb(.82, .6, .62, .2, 0, .3, 0), shell);
  const visor = inst(mergeGeometries([rb(.66, .4, .1, .05, 0, .29, .29), new T.CylinderGeometry(.022, .022, .2, 8).toNonIndexed().translate(0, .68, 0)].map((g) => (g.index ? g.toNonIndexed() : g))), dark);
  const eyes = inst(mergeGeometries([-.14, .14].map((x) => new T.CapsuleGeometry(.045, .08, 4, 10).translate(x, 0, .347))), lit);
  const bulb = inst(new T.SphereGeometry(.065, 14, 10).translate(0, .8, 0), lit);
  const arms = inst(new T.CapsuleGeometry(.075, .24, 4, 10).translate(0, -.17, 0), shell, N * 2);
  const feet = inst(rb(.2, .17, .3, .07, 0, .085, .03), dark, N * 2);
  const caps = inst(mergeGeometries([rb(.74, .06, .74, .025, 0, 0, 0), rb(.44, .16, .44, .05, 0, -.08, 0)].map((g) => g.rotateY(Math.PI / 4).rotateX(-.2).translate(0, .72, -.06))), dark);
  const cargo = inst(rb(.44, .44, .44, .09, 0, 0, 0), lit);
  [body, head, arms].forEach((m) => { for (let i = 0; i < m.count; i++) m.setColorAt(i, new T.Color('#fff')); });

  /* Décors propres à une formation */
  const props = {}; const prop = (names, o) => { scene.add(o); names.forEach((n) => (props[n] ||= []).push(o)); return o; };
  const mat = (c, r = .45) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
  const tags = [];
  const tag = (name, text, x, y, z) => { const el = document.createElement('span'); el.textContent = text; $('#tags').append(el); tags.push({ el, name, p: new T.Vector3(x, y, z) }); };
  const gates = prop(['pipeline'], new T.Group());
  ['API gateway', 'Kafka', EN ? 'LLM services' : 'Services LLM', 'Core banking'].forEach((n, i) => {
    const m = mat([GROUPS[0], GROUPS[1], GROUPS[2], GROUPS[4]][i]), g = new T.Group(); g.position.x = ARCHES[i];
    g.add(sh(new T.Mesh(rb(.7, 2.9, .4, .15, 0, 1.45, 2.6), m)), sh(new T.Mesh(rb(.7, 2.9, .4, .15, 0, 1.45, -2.6), m)), sh(new T.Mesh(rb(.7, .5, 5.6, .15, 0, 2.95, 0), m)));
    gates.add(g); tag('pipeline', n, ARCHES[i], 4.7, 0);
  });
  const hubs = prop(['agent'], new T.Group());
  HUBS.forEach((h, i) => {
    const m = sh(new T.Mesh(new T.CylinderGeometry(1.25, 1.35, .7, 48), mat(HUBC[i]))); m.position.set(h.x, .35, h.z); hubs.add(m);
    const c = sh(new T.Mesh(rb(.8, .8, .8, .14), mat('#ffffff', .3))); c.position.set(h.x, 1.35, h.z); c.rotation.y = i; hubs.add(c);
    tag('agent', (EN ? ['Context', 'Tools', 'Guardrails', 'Costs'] : ['Contexte', 'Outils', 'Garde-fous', 'Coûts'])[i], h.x, 2.5, h.z);
  });
  STEPS.forEach((s, i) => prop(['stairs'], sh(new T.Mesh(rb(5.1, s.h, 5, .18, 0, s.h / 2, 0), mat(['#fff3ea', '#ffe3d3', '#ffd2bb'][i])))).position.x = s.x);
  STEPS.forEach((s, i) => tag('stairs', (EN ? ['Bachelor', 'Engineer', 'Certified'] : ['Licence', 'Ingénieur', 'Certifié'])[i], s.x, s.h * .45, 2.6));
  const ball = prop(['planet'], new T.Mesh(new T.SphereGeometry(3.5, 64, 40), mat('#f4f7ff', .6))); ball.receiveShadow = true; ball.position.y = 4.4;
  const tex = (u) => { const t = new T.TextureLoader().load(u, (x) => R.initTexture(x)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const screen = (w, H, d, u, r) => {
    const g = new T.Group(); g.add(sh(new T.Mesh(rb(w + .24, H + .24, d, r), mat('#0c1513', .3))));
    const p = new T.Mesh(new T.PlaneGeometry(w, H), new T.MeshBasicMaterial({ map: tex(u), toneMapped: false })); p.position.z = d / 2 + .006; g.add(p); return g;
  };
  const doc = prop(['octopus'], screen(6.2, 3.87, .22, '/img/doctopus.jpg', .1)); doc.position.set(0, 2.35, 1.1);
  const skull = prop(['octopus'], sh(new T.Mesh(new T.SphereGeometry(1.75, 48, 36).scale(1, 1.12, .9), mat('#ff7f50', .35)))); skull.position.set(0, 6.05, 0);
  const eyeG = prop(['octopus'], new T.Group()); const pupils = [];
  [-.72, .72].forEach((x) => {
    const w = sh(new T.Mesh(new T.SphereGeometry(.62, 32, 24), mat('#ffffff', .2))); w.position.set(x, 5.85, 1.3);
    const p = new T.Mesh(new T.SphereGeometry(.3, 24, 18), dark); w.add(p); pupils.push(p); eyeG.add(w);
  });
  const phone = prop(['wheel'], screen(2.35, 4.25, .2, '/img/winandwin.jpg', .1)); phone.position.set(0, 5.1, .3);
  const peg = prop(['wheel'], sh(new T.Mesh(new T.ConeGeometry(.32, .8, 24).rotateX(Math.PI), mat('#e8372c')))); peg.position.set(0, 10.95, .3);
  const allProps = [...new Set(Object.values(props).flat())];

  /* Mise en page : chaque formation occupe une zone de l'écran */
  let W, H, small, dpr = Math.min(devicePixelRatio, 1.5), tops = [];
  const measure = () => {
    tops = secs.map((s) => { const r = s.el.getBoundingClientRect(); s.hgt = r.height; return r.top + scrollY; });
    // Sur mobile, la scène prend la place laissée sous le texte
    secs.forEach((s, i) => { const b = i ? $('.txt,.end', s.el) : $('.hero__info', s.el); s.f.y0 = clamp(((i ? 78 : b.offsetTop) + b.offsetHeight + 14) / innerHeight, .3, 1); });
  };
  const resize = () => {
    W = innerWidth; H = innerHeight; small = W <= 820; R.setPixelRatio(dpr); R.setSize(W, H, false);
    root.style.setProperty('--vh', H + 'px'); measure();
  };
  addEventListener('resize', resize); addEventListener('load', measure); document.fonts?.ready.then(measure); resize();
  const zone = (f) => {
    if (small) { if (f.y0 > .84) return { x: .5, y: 1.4, w: .9, h: .3 }; const h = 1 - f.y0; // plus de place : la scène sort de l'écran
      return { x: .5, y: f.y0 + h * (f.wide ? .62 : .5), w: f.wide ? 1.75 : .98, h: h * .92 }; }
    if (f.wide) return { x: .5, y: f === F.wave ? .83 : .69, w: 1.02, h: .34 };
    return { x: .728, y: .53, w: .52, h: .86 };
  };
  const tan = Math.tan(14 * Math.PI / 180);
  const view = (f, o) => {
    const z = zone(f), d = Math.max(f.h / (2 * tan * z.h), f.w / (2 * tan * (W / H) * z.w));
    o.t.fromArray(f.target); o.p.fromArray(f.dir).normalize().multiplyScalar(d).add(o.t); o.x = z.x; o.y = z.y; return o;
  };
  const VA = { t: new T.Vector3(), p: new T.Vector3() }, VB = { t: new T.Vector3(), p: new T.Vector3() };

  /* Entrées */
  const mouse = { x: 0, y: 0, px: innerWidth / 2, py: innerHeight / 2, on: false }, ray = new T.Raycaster(), gaze = new T.Vector3(0, 2, 12), goal = new T.Vector3();
  addEventListener('pointermove', (e) => { mouse.px = e.clientX; mouse.py = e.clientY; mouse.on = e.pointerType !== 'touch'; });
  const st = Array.from({ length: N }, (_, i) => ({ h: calm ? 0 : 8 + rand(i) * 6, v: 0, wait: calm ? 0 : .05 + rand(i + 40) * .55, spin: 0, sx: -9e3, sy: 0, r: 0, cool: 0, k: rand(i + 200), p: new T.Vector3(), yaw: 0, pitch: 0 }));
  const LABELS = [
    ['Agents LLM', 'Tool calling', 'RAG', 'AI SDK', EN ? 'Guardrails' : 'Garde-fous', EN ? 'LLM services' : 'Services LLM'],
    ['Scoring', 'NLP', 'OCR', 'Classification', 'Machine learning', 'Data science'],
    [EN ? 'Target architecture' : 'Architecture cible', 'C4 / UML', EN ? 'API design' : 'Design d’API', 'Microservices', EN ? 'Event-driven' : 'Événementiel', 'RPA'],
    ['Python', 'Java', 'TypeScript', 'SQL', 'Design patterns', 'TDD'],
    ['Kubernetes', 'Docker', 'Helm', 'Kafka', 'Keycloak', 'GitLab CI/CD', 'Ansible', 'Grafana']];
  const label = (i) => { const g = LABELS[i % 5]; return g[Math.floor(i / 5) % g.length]; };
  const jump = (i, v) => { const s = st[i]; if (!calm && s.h < .05 && s.wait <= 0) { s.v = v; sound.hop(i); } };
  const bubble = $('#bubble'); let said = -1, saidT = 0;
  const pick = (x, y) => { let b = -1, bd = 1e9; st.forEach((s, i) => { const d = Math.hypot(s.sx - x, s.sy - y); if (d < s.r && s.p.dz < bd) { bd = s.p.dz; b = i; } }); return b; };
  addEventListener('click', (e) => {
    if (e.target.closest('a,button,label,input,textarea')) return;
    const i = pick(e.clientX, e.clientY); if (i < 0) return;
    said = i; saidT = 2.2; bubble.textContent = label(i); sound.chirp(i); jump(i, 7.5); if (!calm) st[i].spin = 1;
  });
  $$('.skills button').forEach((b, g) => {
    b.setAttribute('aria-pressed', 'false');
    const go = () => { for (let i = g; i < N; i += 5) jump(i, 5 + rand(i) * 2); };
    b.addEventListener('pointerenter', go);
    b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; $$('.skills button').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', on); focusG = on ? g : -1; go(); });
  });
  let focusG = -1;
  $('#spin').addEventListener('click', () => { if (calm) wheel.a += Math.PI / 4; else wheel.v = -(7 + Math.random() * 4); });

  /* Boucle */
  const mk = () => ({ p: new T.Vector3(), q: new T.Quaternion(), c: new T.Color(), s: 1, arm: 0, walk: 0, hop: 0, cargo: 0, cap: 0 });
  const A = mk(), B = mk(), zero = (o) => { o.walk = o.hop = o.cargo = o.cap = 0; return o; };
  const Mr = new T.Matrix4(), Mh = new T.Matrix4(), Ml = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), v = new T.Vector3(), upv = new T.Vector3(), one = new T.Vector3(1, 1, 1), col = new T.Color(), bg = new T.Color(), pale = new T.Color('#6f8a86');
  const setM = (m, i, x, y, z, rx, ry, rz, base, sy = 1) => { Ml.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), sc.set(1, sy, 1)); m.setMatrixAt(i, Ml.premultiply(base)); };
  const bar = $('.bar'), links = $$('.bar nav a:not(.lang)'), navIds = links.map((a) => a.hash.slice(1)); let shown = '', current = null;
  secs.forEach((s) => { s.t = $('.txt,.end', s.el); });
  let lastNotch = 0, sm = 0, last = performance.now(), time = 0, slow = 0, frames = 0, first = true;

  const stage = () => { // position continue dans la suite des formations
    let s = 0; const y = scrollY;
    for (let i = 1; i < tops.length; i++) s += clamp((y - (tops[i] - H * .97)) / (H * .87));
    return s;
  };

  function frame(now) {
    requestAnimationFrame(frame);
    const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 0, .1); if (!calm) time += dt;
    const goalS = stage(); if (first || calm) { sm = goalS; first = false; } sm += (goalS - sm) * (1 - Math.exp(-dt * 11));
    if (Math.abs(goalS - sm) < 1e-4) sm = goalS;
    const ia = Math.min(Math.floor(sm), secs.length - 1), ib = Math.min(ia + 1, secs.length - 1), k = calm ? Math.round(sm - ia) : sm - ia;
    const SA = secs[ia], SB = secs[ib], fa = SA.f, fb = SB.f, ek = ease(k);

    // Couleurs de la page
    bg.copy(SA.bg).lerp(SB.bg, ease(clamp((k - .15) / .5)));
    const near = k < .5 ? SA : SB, hex = '#' + bg.getHexString();
    if (hex !== shown) { shown = hex; document.body.style.backgroundColor = hex; bar.style.setProperty('--bg', hex); bar.style.setProperty('--ink', near.ink); }
    if (near !== current) { current = near; sound.chapter(secs.indexOf(near)); let id = ''; for (const s of secs) { if (navIds.includes(s.el.id)) id = s.el.id; if (s === near) break; } links.forEach((a) => (a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
    // Le texte s'efface en quittant l'écran, pour ne jamais croiser le fond du voisin
    secs.forEach((s, i) => {
      if (!s.t) return; const top = tops[i] - scrollY, bot = top + s.hgt, d = Math.max(top, H - bot, 0) / H;
      const op = d > 1 ? 0 : 1 - clamp((d - .26) / .28); if (op !== s.op) { s.op = op; s.t.style.opacity = op; }
    });

    // Caméra
    view(fa, VA); view(fb, VB);
    VA.p.lerp(VB.p, ek); VA.t.lerp(VB.t, ek); const zx = mix(VA.x, VB.x, ek), zy = mix(VA.y, VB.y, ek);
    mouse.x += ((mouse.on ? mouse.px / W * 2 - 1 : 0) - mouse.x) * .05; mouse.y += ((mouse.on ? 1 - mouse.py / H * 2 : 0) - mouse.y) * .05;
    const dist = VA.p.distanceTo(VA.t);
    cam.position.copy(VA.p); if (!calm) { cam.position.x += mouse.x * dist * .035; cam.position.y += mouse.y * dist * .02; }
    cam.position.y = Math.max(.6, cam.position.y); cam.lookAt(VA.t);
    cam.aspect = W / H; cam.far = dist + 90; cam.setViewOffset(W, H, (.5 - zx) * W, (.5 - zy) * H, W, H); cam.updateMatrixWorld();

    // Regard
    if (mouse.on) { ray.setFromCamera({ x: mouse.px / W * 2 - 1, y: 1 - mouse.py / H * 2 }, cam); goal.copy(ray.ray.direction).multiplyScalar(dist * .72).add(cam.position); }
    else goal.set(Math.sin(time * .7) * 6, 2 + Math.sin(time * .9) * 1.5, dist * .5);
    gaze.lerp(goal, calm ? 1 : 1 - Math.exp(-dt * 9));

    // Roue
    const ww = (SA.name === 'wheel' ? 1 - ek : 0) + (SB.name === 'wheel' && ib !== ia ? ek : 0);
    if (!calm) { wheel.v *= Math.exp(-dt * .65); wheel.a += (wheel.v - .16) * dt; }

    const notch = Math.floor(wheel.a / (Math.PI * 2 / 19)); if (notch !== lastNotch) { lastNotch = notch; if (ww > .5 && Math.abs(wheel.v) > .5) sound.tick(); }
    offer.k = Math.min(1, offer.k + dt / .95);

    // Décors
    for (const p of allProps) {
      const w = (props[SA.name]?.includes(p) ? 1 - k : 0) + (props[SB.name]?.includes(p) ? k : 0);
      const s = ib === ia ? (props[SA.name]?.includes(p) ? 1 : 0) : clamp((w - .3) / .7); const o = s <= 0 ? 0 : s >= 1 ? 1 : 1 + 2.1 * (s - 1) ** 3 + 1.1 * (s - 1) ** 2;
      p.visible = o > .001; p.scale.setScalar(Math.max(o, .001));
    }
    ball.rotation.y = -time * .22; doc.rotation.set(-mouse.y * .06 + Math.sin(time * 1.3) * .012, mouse.x * .12, 0); phone.rotation.set(-mouse.y * .1, mouse.x * .22, 0);
    pupils.forEach((p) => { v.copy(gaze).sub(p.parent.getWorldPosition(upv)).normalize(); p.position.copy(v.multiplyScalar(.42)); });
    peg.rotation.z = Math.sin(wheel.a * 38) * clamp(Math.abs(wheel.v) * .06, 0, .3);

    // Robots
    for (let i = 0; i < N; i++) {
      const s = st[i], stag = .45, kk = ease(clamp(k * (1 + stag) - stag * s.k));
      zero(A); fa.at(i, time, A);
      let air = 0;
      if (kk > 0 && ib !== ia) {
        zero(B); fb.at(i, time, B); air = Math.sin(kk * Math.PI);
        const d = A.p.distanceTo(B.p); A.p.lerp(B.p, kk); A.p.y += air * Math.min(3.2, d * .32); A.q.slerp(B.q, kk); A.c.lerp(B.c, kk);
        A.s = mix(A.s, B.s, kk); A.arm = mix(A.arm, B.arm, kk); A.walk = mix(A.walk, B.walk, kk); A.hop = mix(A.hop, B.hop, kk); A.cargo = mix(A.cargo, B.cargo, kk); A.cap = mix(A.cap, B.cap, kk);
        A.arm = mix(A.arm, 2.6, air * .7);
      }
      // Sauts, chute d'arrivée, rebond
      if (sm > .7 && (s.wait > 0 || s.h > 5)) { s.wait = s.h = s.v = 0; } // défilement pendant l'arrivée
      if (s.wait > 0) s.wait -= dt; else { s.v -= 28 * dt; s.h += s.v * dt; if (s.h < 0) { s.h = 0; s.v = s.v < -3 ? -s.v * .32 : 0; } }
      s.cool -= dt; s.spin = Math.max(0, s.spin - dt * 1.5);
      const lift = s.h + (calm ? 0 : A.hop), sq = 1 + clamp(s.v * .018, -.16, .16);
      upv.set(0, 1, 0).applyQuaternion(A.q); A.p.addScaledVector(upv, lift);
      if (s.spin > 0) A.q.multiply(q.setFromAxisAngle(v.set(0, 1, 0), ease(1 - s.spin) * Math.PI * 2));
      Mr.compose(A.p, A.q, sc.set(A.s / Math.sqrt(sq), A.s * sq, A.s / Math.sqrt(sq)));
      const look = mix(fa.look, fb.look, k);
      v.copy(gaze).sub(A.p).applyQuaternion(q.copy(A.q).invert());
      s.yaw += (clamp(Math.atan2(v.x, v.z), -1.1, 1.1) * look - s.yaw) * .16; s.pitch += (clamp(-Math.atan2(v.y - .9, Math.hypot(v.x, v.z)), -.5, .4) * look - s.pitch) * .16;
      const step = Math.sin(time * 11 + i * 2) * A.walk;
      body.setMatrixAt(i, Mr);
      Mh.compose(v.set(0, .7 + Math.abs(step) * .03, 0), q.setFromEuler(e.set(s.pitch, s.yaw, Math.sin(time * 1.4 + i) * .04, 'YXZ')), one).premultiply(Mr); e.order = 'XYZ';
      head.setMatrixAt(i, Mh); visor.setMatrixAt(i, Mh); bulb.setMatrixAt(i, Mh);
      caps.setMatrixAt(i, Ml.makeScale(A.cap, A.cap, A.cap).premultiply(Mh)); if (A.cap > .5) bulb.setMatrixAt(i, Ml.makeScale(0, 0, 0));
      const bl = calm ? 1 : ((time * .27 + s.k * 7) % 1) > .965 ? .1 : 1; setM(eyes, i, 0, .29, 0, 0, 0, 0, Mh, bl);
      const sw = step * .5 * (1 - A.cargo); setM(arms, i * 2, -.37, .6, 0, sw, 0, -A.arm, Mr); setM(arms, i * 2 + 1, .37, .6, 0, -sw, 0, A.arm, Mr);
      const dang = lift > .15 || air > .1 ? Math.sin(time * 14 + i) * .5 : 0;
      setM(feet, i * 2, -.16, Math.max(0, step) * .1, step * .13, dang, 0, 0, Mr); setM(feet, i * 2 + 1, .16, Math.max(0, -step) * .1, -step * .13, -dang, 0, 0, Mr);
      setM(cargo, i, 0, 1.92, 0, 0, time * .6 + i, 0, Mr); if (A.cargo < .02) cargo.setMatrixAt(i, Ml.makeScale(0, 0, 0)); 
      if (focusG >= 0 && i % 5 !== focusG) { const w = (SA.name === 'planet' ? 1 - ek : 0) + (SB.name === 'planet' ? ek : 0); A.c.lerp(pale, w * .92); }
      col.copy(A.c); body.setColorAt(i, col); head.setColorAt(i, col); arms.setColorAt(i * 2, col); arms.setColorAt(i * 2 + 1, col);
      // Projection : survol et clic
      v.set(0, .8, 0).applyMatrix4(Mr); s.p.dz = v.distanceTo(cam.position); const px = A.s * H / (2 * tan * s.p.dz); v.project(cam);
      s.sx = (v.x + 1) / 2 * W; s.sy = (1 - v.y) / 2 * H; s.r = px * .62;
      if (mouse.on && s.cool <= 0 && Math.hypot(s.sx - mouse.px, s.sy - mouse.py) < s.r) { jump(i, 4.4); s.cool = .9; }
    }
    for (const m of [body, head, visor, eyes, bulb, arms, feet, cargo, caps]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }

    // Étiquettes et bulle
    for (const g of tags) {
      const w = (SA.name === g.name ? 1 - k * 2.5 : 0) + (SB.name === g.name ? k * 3 - 2 : 0); g.el.style.opacity = clamp(w);
      if (w > 0) { v.copy(g.p).project(cam); g.el.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px) translate(-50%,-50%)`; }
    }
    saidT -= dt; bubble.style.opacity = said >= 0 ? clamp(saidT * 4) : 0;
    if (said >= 0) { const s = st[said], bw = bubble.offsetWidth / 2 + 8; bubble.style.transform = `translate(${clamp(s.sx, bw, W - bw)}px,${Math.max(60, s.sy - s.r * 1.6)}px) translate(-50%,-100%)`; }

    if (scrollY < H * .3 && !calm) kinetic(mouse.px, mouse.py, mouse.on);
    R.render(scene, cam);
    // Machine lente : on baisse la définition
    if (++frames > 60 && raw < .2) { slow = slow * .95 + raw * .05; if (slow > .026 && dpr > 1) { dpr = Math.max(1, dpr - .35); resize(); frames = 0; slow = 0; } }
    root.dataset.ready = '1';
  }
  R.compileAsync(scene, cam).catch(() => {}).then(() => {
    // Tout est dessiné une fois ici : aucun décor ne se prépare pendant le défilement
    cam.position.set(0, 8, 40); cam.lookAt(0, 3, 0); allProps.forEach((o) => { o.visible = true; o.traverse((m) => { m.frustumCulled = false; }); }); R.render(scene, cam);
    last = performance.now(); requestAnimationFrame(frame);
  });
}
