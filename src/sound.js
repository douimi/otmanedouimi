// Son généré dans le navigateur : aucune piste à télécharger. Coupé tant que le visiteur ne l'active pas.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const ROOTS = [57, 60, 55, 62, 57, 53, 60, 55, 58, 62, 57, 60, 57];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let ctx, out, echo, pad = [], root = 57, on = false, timer, last = 0;

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  out = ctx.createGain(); out.gain.value = 0;
  const limit = ctx.createDynamicsCompressor(); out.connect(limit).connect(ctx.destination);
  echo = ctx.createDelay(1); echo.delayTime.value = .29;
  const back = ctx.createGain(); back.gain.value = .34; echo.connect(back).connect(echo); back.connect(out);
  const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 520; low.connect(out);
  pad = [0, 7, 12, 16].map((n, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.detune.value = (i - 1.5) * 5; g.gain.value = .045;
    o.frequency.value = hz(root - 12 + n); o.connect(g).connect(low); o.start(); return { o, n };
  });
}
function tone(midi, vol, len, type = 'sine') {
  if (!on || !ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = hz(midi); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g); g.connect(out); g.connect(echo); o.start(t); o.stop(t + len + .02);
}
const arpeggio = () => { if (Math.random() < .55) tone(root + 12 + SCALE[Math.floor(Math.random() * 7)], .05, .9); };

export const sound = {
  get on() { return on; },
  set(v) {
    on = v; if (v && !ctx) build(); if (!ctx) return;
    if (v) ctx.resume();
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v ? .55 : 0, ctx.currentTime, v ? .5 : .08);
    clearInterval(timer); if (v) timer = setInterval(arpeggio, 420);
  },
  hop(i) { const n = performance.now(); if (n - last < 45) return; last = n; tone(root + 12 + SCALE[i % SCALE.length], .13, .35); },
  chirp(i) { [0, 4, 7].forEach((d, k) => setTimeout(() => tone(root + 24 + SCALE[i % 5] + d, .09, .16, 'square'), k * 70)); },
  tick() { tone(96, .05, .05, 'square'); },
  chapter(i) { root = ROOTS[i % ROOTS.length]; if (ctx) pad.forEach(({ o, n }) => o.frequency.setTargetAtTime(hz(root - 12 + n), ctx.currentTime, .35)); },
};
document.addEventListener('visibilitychange', () => { if (ctx && on) (document.hidden ? ctx.suspend() : ctx.resume()); });
