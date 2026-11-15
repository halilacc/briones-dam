// Briones dünyası test sayfası: main.js'teki gibi kurar (p kaydırıcısı, bölüm düğmeleri, mobil, seçim).
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '../src/styles/tokens.css';
import * as THREE from 'three';
import { loadJson } from '../src/geo.js';
import { readPalette } from '../src/palette.js';
import { chapters } from '../src/chapters.js';
import { createWorld } from '../src/briones/world.js';

const $ = (id) => document.getElementById(id);
const kap = $('kap'), canvas = $('c'), out = $('cikti'), kart = $('kart');
const q = new URLSearchParams(location.search);
if (q.get('mobil') === '1') { $('mob').checked = true; kap.classList.add('mobil'); }
if (q.get('p')) $('p').value = q.get('p');

await document.fonts.ready;
const palette = readPalette();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.localClippingEnabled = true;
renderer.setClearColor(palette.paper, 1);

const names = ['arazi', 'barajlar', 'faylar', 'sinir', 'depremler', 'briones'];
const vals = await Promise.all(names.map((n) => loadJson(`data/${n}.json`)));
const data = Object.fromEntries(names.map((n, i) => [n, vals[i]]));
const t0 = performance.now();
const world = await createWorld({
  renderer, palette, data, quality: { mobile: $('mob').checked, dpr: 2 },
  onProgress: (f) => { out.textContent = `yükleniyor ${(f * 100).toFixed(0)}%`; },
});
const buildMs = performance.now() - t0;

chapters.forEach((c, i) => {
  if (c.world !== 'briones') return;
  const b = document.createElement('button');
  b.textContent = `${i} ${c.id}`;
  b.onclick = () => { $('p').value = i + 0.2; };
  $('bolum').append(b);
});

const state = { p: 1, exact: 1, t: 0, dt: 0, w: 1, h: 1, mobile: false, reduced: false, pointer: { x: 0, y: 0, inside: false }, hover: null, selected: null, lang: 'tr' };
let lang = 'tr';
window.__briones = { world, state, renderer };

function size() {
  const w = kap.clientWidth, h = kap.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  return [w, h];
}

function frameCamera(cam, w, h, mobile) {
  cam.aspect = w / h;
  const rem = 16, bar = 3.25 * rem;
  let cx, cy;
  if (mobile) {
    cx = w / 2; cy = (bar + h * 0.52) / 2;
    Object.assign(kart.style, { left: '8px', right: '8px', top: `${h * 0.52}px`, bottom: '8px', width: '' });
  } else {
    const left = 27 * rem + 2 * rem, right = w - 13 * rem;
    cx = (left + right) / 2; cy = (bar + h) / 2;
    Object.assign(kart.style, { left: `${2 * rem}px`, top: `${bar + 24}px`, width: `${27 * rem}px`, bottom: '', right: '', height: `${h * 0.5}px` });
  }
  kart.style.display = $('kartg').checked ? '' : 'none';
  cam.setViewOffset(w, h, Math.round(w / 2 - cx), Math.round(h / 2 - cy), w, h);
  cam.updateProjectionMatrix();
}

canvas.addEventListener('pointerup', (e) => {
  const r = canvas.getBoundingClientRect();
  const hit = world.pick(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1, e.pointerType);
  state.selected = hit?.id ?? null;
  world.select(state.selected);
  out.textContent = hit ? JSON.stringify({ kind: hit.kind, id: hit.id, data: hit.data }, null, 1) : 'seçim yok';
});

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  render(now);
}
function render(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  const [w, h] = size();
  const p = Number($('p').value);
  const mobile = $('mob').checked;
  kap.classList.toggle('mobil', mobile);
  const l = $('en').checked ? 'en' : 'tr';
  if (l !== lang) { lang = l; world.setLang(lang); }
  Object.assign(state, { p, exact: p, t: now / 1000, dt, w, h, mobile, reduced: $('red').checked, lang });
  world.update(state);
  frameCamera(world.camera, w, h, mobile);
  renderer.render(world.scene, world.camera);
  $('pv').textContent = `${p.toFixed(3)} · ${renderer.info.render.triangles} üçgen · ${renderer.info.render.calls} çağrı · kurulum ${buildMs.toFixed(0)} ms`;
}
requestAnimationFrame(frame);
// Test görüntüsü: tuvali (kart alanı yarı saydam) yerel alıcıya gönderir (yalnız geliştirme)
window.__briones.shot = async (name, p, opts = {}) => {
  const mobile = !!opts.mobile;
  const [w, h] = mobile ? [390, 844] : opts.size ?? [1440, 900];
  kap.style.width = `${w}px`;
  kap.style.height = `${h}px`;
  renderer.setPixelRatio(opts.dpr ?? 1);
  window.__briones.go(p, { ...opts, mobile });
  const c2 = document.createElement('canvas');
  c2.width = canvas.width; c2.height = canvas.height;
  const g = c2.getContext('2d');
  g.drawImage(canvas, 0, 0);
  if (opts.kart !== false) {
    const r = kart.getBoundingClientRect(), k = kap.getBoundingClientRect(), s = canvas.width / w;
    g.fillStyle = 'rgba(245,240,228,0.82)';
    g.fillRect((r.left - k.left) * s, (r.top - k.top) * s, r.width * s, r.height * s);
  }
  const url = c2.toDataURL('image/jpeg', 0.88);
  await fetch(`http://127.0.0.1:5199/${name}`, { method: 'POST', body: url });
  return $('pv').textContent;
};
// Gizli sekmede rAF durur: ekran görüntüsünden önce elle bir kare çiz
window.__briones.go = (p, opts = {}) => {
  if (p != null) $('p').value = p;
  if (opts.mobile != null) $('mob').checked = opts.mobile;
  if (opts.reduced != null) $('red').checked = opts.reduced;
  if (opts.kart != null) $('kartg').checked = opts.kart;
  if (opts.en != null) $('en').checked = opts.en;
  render(opts.t ?? performance.now());
  render(opts.t ?? performance.now());
  return $('pv').textContent;
};
