// Kaliforniya dünyası test sayfası: main gibi kurar; p kaydırıcısı, mobil çerçeve, katmanlar, seçim çıktısı.
import '@fontsource-variable/archivo';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import '@fontsource/ibm-plex-mono';
import '../src/styles/tokens.css';
import * as THREE from 'three';
import { readPalette } from '../src/palette.js';
import { loadJson } from '../src/geo.js';
import { createWorld } from '../src/ca/world.js';

const $ = (id) => document.getElementById(id);
const canvas = $('c'), stage = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.localClippingEnabled = true;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

await document.fonts.ready;
const palette = readPalette();
const [arazi, barajlar, faylar, sinir] = await Promise.all(['arazi', 'barajlar', 'faylar', 'sinir'].map((n) => loadJson(`data/${n}.json`)));
const data = { arazi, barajlar, faylar, sinir };

const state = { p: 0, exact: 0, t: 0, dt: 0, w: 1, h: 1, mobile: false, reduced: false, pointer: { x: 0, y: 0, inside: false }, hover: null, selected: null, lang: 'tr' };
let world = null, building = null;

async function build() {
  const mobile = $('mobile').checked;
  stage.classList.toggle('mobile', mobile);
  world?.dispose();
  world = null;
  const t0 = performance.now();
  building = createWorld({ renderer, palette, data, quality: { mobile, dpr: renderer.getPixelRatio() }, onProgress: () => {} });
  world = await building;
  world.setLayers(layers());
  log(`kurulum ${Math.round(performance.now() - t0)} ms, arazi üçgeni ${world.stats.terrainTriangles}`);
}
const layers = () => ({ barajlar: $('l-barajlar').checked, cesmd: $('l-cesmd').checked, faylar: $('l-faylar').checked });
const log = (s) => { $('out').textContent = s + '\n' + $('out').textContent; };

$('mobile').onchange = build;
for (const id of ['l-barajlar', 'l-cesmd', 'l-faylar']) $(id).onchange = () => world?.setLayers(layers());
$('p').oninput = () => { state.p = state.exact = +$('p').value; $('pv').textContent = state.p.toFixed(3); };
$('reduced').onchange = () => { state.reduced = $('reduced').checked; };
$('en').onchange = () => { state.lang = $('en').checked ? 'en' : 'tr'; world?.setLang(state.lang); };

const ndc = (e) => {
  const r = canvas.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1];
};
canvas.addEventListener('pointermove', (e) => {
  const [x, y] = ndc(e);
  Object.assign(state.pointer, { x, y, inside: true });
  state.hover = world?.pick(x, y) || null;
  canvas.style.cursor = state.hover ? 'pointer' : '';
});
canvas.addEventListener('pointerleave', () => { state.pointer.inside = false; state.hover = null; });
canvas.addEventListener('click', (e) => {
  const hit = world?.pick(...ndc(e));
  state.selected = hit?.id || null;
  world?.select(state.selected);
  log(hit ? `${hit.id} ${hit.data.ad} | h ${hit.data.yukseklik_m} m | cesmd ${hit.data.cesmd_kayit}` : 'seçim yok');
});

await build();

let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  frame(now);
}
function frame(now) {
  if (!world) return;
  state.dt = Math.min((now - last) / 1000, 1 / 30); last = now;
  state.t = now / 1000;
  state.mobile = $('mobile').checked;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
  state.w = w; state.h = h;
  world.camera.aspect = w / h;
  // main gibi: kamerayı kartın dışındaki serbest alanın ortasına kaydır
  // main.frameCamera'nın aynısı: üst çubuk 52 px, sağ cetvel 13rem
  const card = $('card').getBoundingClientRect(), bar = 52, rail = 208;
  const cx = state.mobile ? w / 2 : (card.width + w - rail) / 2;
  const cy = state.mobile ? (bar + h * 0.52) / 2 : (bar + h) / 2;
  world.camera.setViewOffset(w, h, Math.round(w / 2 - cx), Math.round(h / 2 - cy), w, h);
  world.update(state);
  renderer.render(world.scene, world.camera);
  const i = renderer.info.render;
  $('stats').textContent = `üçgen ${i.triangles} · çizim ${i.calls} · dpr ${renderer.getPixelRatio()}`;
}
requestAnimationFrame(loop);
// gizli sekmede rAF durur: testte kareyi elle çiz
window.__ca = { state, get world() { return world; }, renderer, frame: (p) => { if (p != null) state.p = state.exact = p; frame(performance.now()); } };
