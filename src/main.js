import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './styles/site.css';

import * as THREE from 'three';
import { SWITCH } from './chapters.js';
import { loadJson } from './geo.js';
import { readPalette } from './palette.js';
import { createUi } from './ui/ui.js';

const root = document.documentElement;
const canvas = document.getElementById('sahne');

// ── Ayarlar: dil ve sakin kip (prefers-reduced-motion'a bağlı değil, bkz. CLAUDE.md) ──
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* özel pencere */ } },
};
const urlLang = new URLSearchParams(location.search).get('lang');
const savedLang = store.get('dil');
const browserLang = /^tr\b/i.test(navigator.language ?? '') ? 'tr' : 'en';
let lang = urlLang === 'en' || urlLang === 'tr' ? urlLang : savedLang === 'en' || savedLang === 'tr' ? savedLang : browserLang;
let reduced = store.get('sakin') === '1';
root.classList.toggle('sakin', reduced);

// ── Kaydırma → kesirli bölüm ──
let anchors = [];
let exact = 0;
let smooth = 0;
let hold = 0; // açılış ve ilk kart okunurken harita yerinde durur (px)
function measure() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  anchors = ui.sections.map((s, i) => (i === 0 ? 0 : Math.min(s.offsetTop, max)));
  for (let i = 1; i < anchors.length; i++) anchors[i] = Math.max(anchors[i], anchors[i - 1] + 1);
  const hero = ui.sections[0]?.querySelector('.acilis')?.offsetHeight ?? 0;
  const firstCard = ui.sections[0]?.querySelector('.kart')?.offsetHeight ?? 0;
  hold = hero + (matchMedia('(max-width: 767px)').matches ? firstCard - innerHeight * 0.6 : innerHeight * 0.5);
  hold = Math.max(0, Math.min(hold, (anchors[1] ?? 1) - 1));
  readScroll();
}
function readScroll() {
  const y = scrollY;
  let p = anchors.length - 1;
  for (let i = 0; i < anchors.length - 1; i++) {
    const from = i === 0 ? hold : anchors[i];
    if (y < anchors[i + 1]) { p = i + Math.max(0, (y - from) / (anchors[i + 1] - from)); break; }
  }
  exact = p;
}
const goTo = (i) => {
  setRoam(false);
  scrollTo({ top: anchors[i] ?? 0, behavior: reduced ? 'auto' : 'smooth' });
};

// ── Serbest gezinme (yalnız Kaliforniya haritası): kartlar çekilir, sayfa kaymaz ──
// zoom: uzaklık çarpanının logaritması (+ yakın); pan: tüketilmemiş sürükleme (px), ca/world.js km'ye çevirir
const roam = { on: false, zoom: 0, zoomTarget: 0, pan: [0, 0], back: 0 };
const gezinti = document.getElementById('gezinti');
const ZOOM_MIN = -0.5, ZOOM_MAX = 3.5;
const zoomBy = (d) => { roam.zoomTarget = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, roam.zoomTarget + d)); };
function setRoam(on) {
  if (on === roam.on || (on && !worlds.ca)) return;
  if (on) roam.y = scrollY; // kartlar gizlenince sayfa kısalır ve konum sıfırlanır: önce sakla
  roam.on = on;
  root.classList.toggle('gez', on);
  gezinti.hidden = !on;
  ui.showPanel(null, lang);
  if (on) {
    scrollTo(0, 0);
    gezinti.querySelector('[data-gez="kapat"]').focus({ preventScroll: true });
  } else {
    roam.zoomTarget = 0;
    roam.back = 2; // anlatı kadrajına dönüş süresi (s)
    touches.clear();
    measure(); // kartlar geri geldi: bölüm sınırları yeniden
    scrollTo({ top: roam.y, behavior: 'instant' }); // kartın olduğu yere dön, açılışa değil
  }
  readScroll();
}
addEventListener('keydown', (e) => {
  if (!roam.on || e.target.closest?.('input, textarea')) return;
  if (e.key === 'Escape') setRoam(false);
  else if (e.key === '+' || e.key === '=') zoomBy(0.4);
  else if (e.key === '-') zoomBy(-0.4);
});

// ── Arayüz ──
const ui = createUi({
  lang,
  reduced,
  goTo,
  onLang(next) {
    lang = next;
    store.set('dil', lang);
    const u = new URL(location.href);
    u.searchParams.set('lang', lang);
    history.replaceState(history.state, '', u);
    for (const w of Object.values(worlds)) w?.setLang?.(lang);
    requestAnimationFrame(measure);
  },
  onReduced(next) {
    reduced = next;
    store.set('sakin', reduced ? '1' : '0');
    root.classList.toggle('sakin', reduced);
  },
  onLayers(layers) { worlds.ca?.setLayers?.(layers); },
  onSelect(id) { active()?.select(id); state.selected = id; },
  onRoam(action) {
    if (action === 'ac') setRoam(true);
    else if (action === 'kapat') setRoam(false);
    else if (action === 'yakin') zoomBy(0.5);
    else if (action === 'uzak') zoomBy(-0.5);
    else if (action === 'sifirla') { roam.zoomTarget = 0; roam.reset = true; state.orbit.az = state.orbit.el = 0; }
  },
});

addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', () => { resize(); measure(); }, { passive: true });
new ResizeObserver(measure).observe(document.getElementById('bolumler'));

// ── Renderer ──
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  console.error(err);
  ui.noWebgl();
}

const worlds = { ca: null, briones: null };
const mobileQuery = matchMedia('(max-width: 767px)');
let dpr = Math.min(devicePixelRatio || 1, mobileQuery.matches ? 1.5 : 2);
const state = {
  p: 0, exact: 0, t: 0, dt: 0, w: innerWidth, h: innerHeight, mobile: mobileQuery.matches,
  reduced, pointer: { x: 0, y: 0, inside: false }, hover: null, selected: null, lang,
  orbit: { az: 0, el: 0 }, // fareyle sürükleme payı (derece); kaydırınca anlatı kadrajına döner
  roam,
};
const active = () => (smooth < SWITCH ? worlds.ca : worlds.briones);

function resize() {
  if (!renderer) return;
  state.w = innerWidth;
  state.h = innerHeight;
  state.mobile = mobileQuery.matches;
  renderer.setPixelRatio(dpr);
  renderer.setSize(state.w, state.h, false);
}

// Masaüstünde kapanış yazısı görününce sahne yazının üstündeki boşluğa çekilir
const yaziUstu = () => (state.mobile ? state.h : Math.min(state.h, ui.kapanisTop()));

/** Kamera merkezini metin kartının dışındaki serbest alanın ortasına kaydırır (lens kaydırma). */
function frameCamera(camera) {
  const { w, h, mobile } = state;
  camera.aspect = w / h;
  const bar = ui.barHeight();
  let cx, cy;
  if (roam.on) {
    cx = w / 2;
    cy = (bar + h - gezinti.offsetHeight) / 2;
  } else if (mobile) {
    cx = w / 2;
    cy = (bar + h * 0.52) / 2;
  } else {
    // Açılışta harita başlığa yer açar; kaydırdıkça kartın yanındaki kadraja süzülür
    const hero = Math.max(0, 1 - scrollY / h);
    const left = Math.max(ui.cardRight(), w * 0.46 * hero);
    const right = w - ui.railWidth();
    cx = (left + right) / 2;
    cy = (bar + yaziUstu()) / 2;
  }
  camera.setViewOffset(w, h, Math.round(w / 2 - cx), Math.round(h / 2 - cy), w, h);
  camera.updateProjectionMatrix();
}

// ── Seçim (fare: üzerine gelince ipucu; dokunma ya da tıklama: seç) ──
let down = null;
let drag = null; // { x, y, mode: 'dondur' | 'kaydir' }
const touches = new Map(); // gezinti: dokunmatik parmaklar
let pinch = 0;
const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
canvas.addEventListener('pointermove', (e) => {
  state.pointer.x = (e.clientX / innerWidth) * 2 - 1;
  state.pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  state.pointer.inside = true;
  state.pointer.client = [e.clientX, e.clientY];
  state.pointer.type = e.pointerType;
});
canvas.addEventListener('pointerleave', () => { state.pointer.inside = false; });
canvas.addEventListener('pointerdown', (e) => {
  down = [e.clientX, e.clientY, e.pointerType];
  if (e.pointerType === 'mouse') {
    // Anlatıda sürükleme döndürür; gezinmede kaydırır, sağ tık ya da Shift ile döndürür
    if (!roam.on && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, mode: !roam.on || e.button === 2 || e.shiftKey ? 'dondur' : 'kaydir' };
    canvas.setPointerCapture(e.pointerId);
    root.classList.add('surukle');
  } else if (roam.on) {
    // Dokunmatik yalnız gezinmede: tek parmak kaydırır, iki parmak yakınlaştırır (anlatıda sayfa kayar)
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) pinch = spread();
    canvas.setPointerCapture(e.pointerId);
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (touches.has(e.pointerId)) {
    const [px, py] = touches.get(e.pointerId);
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 1) { roam.pan[0] += e.clientX - px; roam.pan[1] += e.clientY - py; }
    else if (touches.size === 2 && pinch > 0) { const d = spread(); zoomBy(Math.log(d / pinch)); pinch = d; }
    return;
  }
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX; drag.y = e.clientY;
  if (drag.mode === 'kaydir') { roam.pan[0] += dx; roam.pan[1] += dy; return; }
  state.orbit.az += dx * 0.3;
  state.orbit.el = Math.min(60, Math.max(-60, state.orbit.el + dy * 0.2));
});
canvas.addEventListener('wheel', (e) => {
  if (!roam.on) return; // anlatıda tekerlek sayfayı kaydırır
  e.preventDefault();
  zoomBy(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015));
}, { passive: false });
canvas.addEventListener('contextmenu', (e) => { if (roam.on) e.preventDefault(); });
const endDrag = (e) => {
  drag = null;
  root.classList.remove('surukle');
  touches.delete(e.pointerId);
  if (touches.size < 2) pinch = 0;
};
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('pointerup', (e) => {
  endDrag(e);
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) { down = null; return; }
  const w = active();
  if (!w?.pick) return;
  const hit = w.pick((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, down[2]);
  down = null;
  ui.showPanel(hit, lang);
  state.selected = hit?.id ?? null;
  w.select?.(state.selected);
});

// ── Döngü ──
const palette = readPalette();
let last = performance.now();
let slow = 0;
let raf = 0;
let shown = null;

function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  smooth = reduced ? exact : smooth + (exact - smooth) * (1 - Math.exp(-4.8 * dt));
  if (Math.abs(smooth - exact) < 1e-4) smooth = exact;
  roam.zoom = reduced ? roam.zoomTarget : roam.zoom + (roam.zoomTarget - roam.zoom) * (1 - Math.exp(-8 * dt));
  roam.back = Math.max(0, roam.back - dt);
  if (!drag && (smooth !== exact || roam.back > 0)) {
    const back = reduced ? 1 : 1 - Math.exp(-3 * dt);
    state.orbit.az -= state.orbit.az * back;
    state.orbit.el -= state.orbit.el * back;
  }

  ui.progress(exact, smooth);
  if (!renderer) return;

  const w = active();
  if (w !== shown) {
    // Dünya değişti: seçim ve ipucu temizlenir
    shown = w;
    state.hover = null;
    state.selected = null;
    state.orbit.az = state.orbit.el = 0;
    ui.showPanel(null, lang);
    ui.tooltip(null);
  }
  if (!w) {
    renderer.setClearColor(palette.paper, 1);
    renderer.clear();
    return;
  }
  Object.assign(state, { p: smooth, exact, t: now / 1000, dt, reduced, lang });

  if (state.pointer.inside && state.pointer.type === 'mouse' && !drag && w.pick) {
    const hit = w.pick(state.pointer.x, state.pointer.y, 'mouse');
    state.hover = hit?.id ?? null;
    ui.tooltip(hit, state.pointer.client, lang);
  } else if (state.hover) {
    state.hover = null;
    ui.tooltip(null);
  }

  const bar = ui.barHeight();
  state.bos = (yaziUstu() - bar) / (state.h - bar);
  w.update(state);
  frameCamera(w.camera);
  renderer.render(w.scene, w.camera);

  // Kalite ayarı: kare süresi uzun süre 28 ms'yi aşarsa çözünürlüğü düşür
  slow = dt > 0.028 ? slow + dt : Math.max(0, slow - dt * 0.5);
  if (slow > 2 && dpr > 1) {
    dpr = Math.max(1, dpr - 0.25);
    slow = 0;
    resize();
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
  else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
});

// ── Başlat ──
async function boot() {
  ui.render(lang);
  await document.fonts.ready;
  measure();
  smooth = exact;
  raf = requestAnimationFrame(frame);
  if (!renderer) return;

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(palette.paper, 1);
  resize();

  const [arazi, barajlar, faylar, sinir, depremler, briones] = await Promise.all(
    ['arazi', 'barajlar', 'faylar', 'sinir', 'depremler', 'briones'].map((n) => loadJson(`data/${n}.json`)),
  );
  const data = { arazi, barajlar, faylar, sinir, depremler, briones };
  const quality = { mobile: state.mobile, dpr };
  const progress = { ca: 0, briones: 0 };
  const report = () => ui.loading(progress.ca * 0.6 + progress.briones * 0.4);

  const make = async (key, load) => {
    const { createWorld } = await load();
    const w = await createWorld({ renderer, palette, data, quality, onProgress: (f) => { progress[key] = f; report(); } });
    w.setLang?.(lang);
    progress[key] = 1;
    report();
    return w;
  };
  try {
    worlds.ca = await make('ca', () => import('./ca/world.js'));
    root.classList.add('hazir');
    worlds.briones = await make('briones', () => import('./briones/world.js'));
    ui.loading(1);
  } catch (err) {
    console.error(err);
    ui.noWebgl(err);
  }
}

boot();

if (import.meta.hot) import.meta.hot.dispose(() => cancelAnimationFrame(raf));
