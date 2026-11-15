// Seçilebilir nesneler ve veri katmanları: CSMIP sensörleri, sondajlar, USC noktaları, depremler, faylar,
// kret salınımı (temsilî).
import * as THREE from 'three';
import { SU_KOTU } from './terrain.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';

const deg = Math.PI / 180;
const dirAz = (az) => new THREE.Vector3(Math.sin(az * deg), 0, -Math.cos(az * deg));
const nf = (v, d = 1, lang = 'tr') => v.toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Kalın çizgi fabrikası; çözünürlük her kare world.update'te güncellenir. */
export function createLines() {
  const mats = [];
  function mat(color, width, opts = {}) {
    const m = new LineMaterial({ color, linewidth: width, transparent: true, worldUnits: false, ...opts });
    m.fog = true;
    mats.push(m);
    return m;
  }
  function line(points, m) {
    const g = new LineGeometry();
    g.setPositions(points.flatMap((p) => [p.x, p.y, p.z]));
    const l = new Line2(g, m);
    l.computeLineDistances();
    return l;
  }
  function resize(w, h) {
    for (const m of mats) m.resolution.set(w, h);
  }
  return { mat, line, resize };
}

function basic(color, opts = {}) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, ...opts });
}

function setOpacity(group, a) {
  group.visible = a > 0.01;
  group.traverse((o) => {
    if (o.material && !o.isSprite) o.material.opacity = a * (o.userData.alpha ?? 1);
  });
}

// ── CSMIP 58183 sensörleri ──
export function createSensors({ briones, local, proj, palette, labels, lines }) {
  const group = new THREE.Group();
  group.name = 'sensorler';
  const items = [];
  const col = palette.sensor;
  const lm = lines.mat(col, 3);
  const lmThin = lines.mat(col, 1.2);
  const cone = new THREE.ConeGeometry(2.8, 8, 14);
  cone.translate(0, 4, 0);
  const ball = new THREE.SphereGeometry(3.6, 20, 12);
  const names = {
    loc1: { tr: 'Loc 1 · sol yaslanma\nkanal 1–3', en: 'Loc 1 · left abutment\nchannels 1–3' },
    loc2: { tr: 'Loc 2 · kret ortası\nkanal 4–6', en: 'Loc 2 · center crest\nchannels 4–6' },
    loc3: { tr: 'Loc 3 · sol kret\nkanal 7–9', en: 'Loc 3 · left crest\nchannels 7–9' },
  };
  for (const s of briones.sensorler.noktalar) {
    const x = proj.x(s.lon), z = proj.z(s.lat);
    const y = local.heightAt(x, z) + 0.6;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    // Gövde yerden 9 m yukarıda (oklar şevin içine girmesin); ince direk zemine iner
    const H = 9;
    g.add(lines.line([new THREE.Vector3(), new THREE.Vector3(0, H, 0)], lmThin));
    const hub = new THREE.Group();
    hub.position.y = H;
    g.add(hub);
    const body = new THREE.Mesh(ball, basic(col));
    hub.add(body);
    const L = 30;
    // Yatay kanallar: briones.json `azimut` (CESMD başlıkları; 6 ve 9 yalnız "kret boyunca" yönü)
    const ch = s.kanallar;
    const dirs = [];
    for (const [k, az] of Object.entries(s.azimut ?? {})) dirs.push([Number(k), dirAz(az)]);
    dirs.push([ch[1], new THREE.Vector3(0, 1, 0)]); // düşey kanal (2, 5, 8)
    for (const [k, d] of dirs) {
      const tip = d.clone().multiplyScalar(L);
      hub.add(lines.line([new THREE.Vector3(), tip], lm));
      const head = new THREE.Mesh(cone, basic(col));
      head.position.copy(tip);
      head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      hub.add(head);
      const lab = labels.label(String(k), { px: 13, weight: 500, color: col, anchor: [0.5, 0.5] });
      lab.position.copy(d.clone().multiplyScalar(L + 8));
      hub.add(lab);
    }
    const name = labels.label(names[s.id] ?? s.ad, { px: 12, anchor: [0, 0] });
    name.position.set(5, H + L + 10, 0);
    g.add(name);
    // Telefonda tam adlar üst üste biner: yalnız "Loc n" (tam ad seçilince görünür)
    const kisa = labels.label(`Loc ${s.id.replace(/\D/g, '')}`, { px: 12, weight: 500, anchor: [0.5, 0] });
    kisa.position.set(0, H + L + 10, 0);
    g.add(kisa);
    group.add(g);
    items.push({ kind: 'sensor', id: s.id, data: s, obj: g, name, kisa, pos: g.position.clone().setY(y + H) });
  }
  return { group, items };
}

// ── DH-1, DH-2 (sol yaslanma, 2015). Derinlik: Şekil 4a'daki en derin ölçüm, YAKLAŞIK ──
export const SONDAJ_DERINLIK = { 'DH-1': 31.5, 'DH-2': 31 };

export function createBorings({ briones, local, proj, palette, labels, lines }) {
  const group = new THREE.Group();
  group.name = 'sondajlar';
  const items = [];
  const col = palette.boring;
  // Yer altında: derinlik testi kapalı ("röntgen"), arazinin içinden görünür
  const lm = lines.mat(col, 3.2, { depthTest: false });
  for (const s of briones.sondajlar.noktalar) {
    const x = proj.x(s.lon), z = proj.z(s.lat);
    const y = local.heightAt(x, z);
    const dep = SONDAJ_DERINLIK[s.id];
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const l = lines.line([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -dep, 0)], lm);
    l.renderOrder = 15;
    g.add(l);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 24), basic(col, { side: THREE.DoubleSide, depthTest: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.4;
    ring.renderOrder = 15;
    g.add(ring);
    const end = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 8), basic(col, { depthTest: false }));
    end.position.y = -dep;
    end.renderOrder = 15;
    g.add(end);
    const lab = labels.label(
      { tr: `${s.id} · ~${nf(dep)} m\nŞekil 4a, yaklaşık`, en: `${s.id} · ~${nf(dep, 1, 'en')} m\nFig. 4a, approx.` },
      { px: 11, anchor: s.id === 'DH-1' ? [1, 0.5] : [0, 0.5] },
    );
    lab.position.set(s.id === 'DH-1' ? -5 : 5, -dep * 0.5, 0);
    g.add(lab);
    group.add(g);
    items.push({ kind: 'sondaj', id: s.id, data: { ...s, derinlik_m: dep }, obj: g, name: lab, pos: g.position });
  }
  return { group, items };
}

// ── Mikrotremor USC1–7 (Tablo 3). İşaret 3DEP zeminine oturtulur; Tablo 3 kotu `data.kot_m`'de ──
export function createUsc({ briones, local, proj, palette, labels, lines }) {
  const group = new THREE.Group();
  group.name = 'usc';
  const items = [];
  const col = palette.usc;
  const lm = lines.mat(col, 2.2);
  const ball = new THREE.SphereGeometry(5.5, 20, 12);
  for (const s of briones.mikrotremor.noktalar) {
    const x = proj.x(s.lon), z = proj.z(s.lat);
    const y = Math.max(local.heightAt(x, z), local.inWater(x, z) ? SU_KOTU : 0); // USC5 su üstünde kalır
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.add(lines.line([new THREE.Vector3(), new THREE.Vector3(0, 16, 0)], lm));
    const head = new THREE.Mesh(ball, basic(col));
    head.position.y = 16;
    g.add(head);
    const lab = labels.label(s.id, { px: 12, weight: 500, anchor: [0, 0.5] });
    lab.position.set(7, 18, 0);
    g.add(lab);
    group.add(g);
    items.push({ kind: 'usc', id: s.id, data: s, obj: g, name: lab, pos: new THREE.Vector3(x, y + 16, z) });
  }
  return { group, items };
}

// ── Depremler (CE58183 kayıtları) ve faylar (GEM) ──
export function createQuakes({ depremler, faylar, region, proj, palette, labels, lines }) {
  const group = new THREE.Group();
  group.name = 'depremler';
  const items = [];
  const col = palette.signal;
  const lm = lines.mat(col, 1.6, { opacity: 0.95 });
  const [W, S, E, N] = region.kutu;
  const surf = (lat, lon) => {
    const h = region.sample(lat, lon);
    return Number.isNaN(h) ? 0 : Math.max(h, 0);
  };
  // Çizim çağrısı bütçesi: işaretler 4 InstancedMesh'te, hiposantr çizgileri tek LineSegments2'de
  const list = depremler.depremler;
  const nF = list.filter((q) => q.makalede).length, nR = list.length - nF;
  const discF = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 40), basic(col, { side: THREE.DoubleSide }), nF);
  const discR = new THREE.InstancedMesh(new THREE.RingGeometry(0.7, 1, 40), basic(col, { side: THREE.DoubleSide }), nR);
  const hypF = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 10), basic(col), nF);
  const hypR = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 10), basic(col, { wireframe: true }), nR);
  for (const m of [discF, discR, hypF, hypR]) { m.frustumCulled = false; group.add(m); }
  const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  const one = new THREE.Quaternion(), mtx = new THREE.Matrix4(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const hypSegs = [];
  let iF = 0, iR = 0;
  for (const q of list) {
    const M = q.makalede && q.Mw_tablo2 != null ? q.Mw_tablo2 : q.M;
    const r = 420 * 2 ** (M - 4);
    const x = proj.x(q.lon), z = proj.z(q.lat);
    const y = surf(q.lat, q.lon) + 25;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    // Hiposantr: derinlik_km, düşey ölçek 1:1 (abartısız)
    const dep = q.derinlik_km * 1000 + y;
    hypSegs.push(x, y, z, x, y - dep, z);
    const [disc, hyp, i] = q.makalede ? [discF, hypF, iF++] : [discR, hypR, iR++];
    let lastS = 0;
    const setScale = (s) => {
      if (s === lastS) return;
      lastS = s;
      disc.setMatrixAt(i, mtx.compose(v.set(x, y, z), flat, sc.setScalar(r * s)));
      hyp.setMatrixAt(i, mtx.compose(v.set(x, y - dep, z), one, sc.setScalar(r * 0.4 * s)));
      disc.instanceMatrix.needsUpdate = hyp.instanceMatrix.needsUpdate = true;
    };
    setScale(1);
    const yil = q.zaman_utc.slice(0, 4);
    const lab = labels.label(
      { tr: `${yil} · ${q.makalede ? 'Mw' : q.M_tip} ${nf(M)}`, en: `${yil} · ${q.makalede ? 'Mw' : q.M_tip} ${nf(M, 1, 'en')}` },
      { px: 11, anchor: [0, 0.5] },
    );
    lab.position.set(r + 300, 0, 0);
    g.add(lab);
    group.add(g);
    items.push({ kind: 'deprem', id: q.id, data: q, obj: g, name: lab, pos: g.position, M, setScale });
  }
  const hg = new LineSegmentsGeometry();
  hg.setPositions(hypSegs);
  group.add(new LineSegments2(hg, lm));

  // Faylar: bölge kutusu içindeki parçalar, araziye ~1 km aralıkla oturtulur
  const fm = lines.mat(col, 1.3, { opacity: 0.6 });
  const segs = []; // tüm faylar tek çizim çağrısında
  const fg = new THREE.Group();
  fg.name = 'faylar';
  const inBox = ([lon, lat]) => lon >= W && lon <= E && lat >= S && lat <= N;
  const faultLabels = [];
  const named = { 'Hayward (No) 2011 CFM': 'Hayward', 'Calaveras (No) 2011 CFM': 'Calaveras', 'Concord 2011 CFM': 'Concord', 'San Andreas (Peninsula) 2011 CFM': 'San Andreas', 'Rodgers Creek - Healdsburg 2011 CFM': 'Rodgers Creek', 'Green Valley 2011 CFM': 'Green Valley' };
  for (const fay of faylar.faylar) {
    let run = [];
    const flush = () => {
      if (run.length >= 2) {
        const pts = [];
        for (let i = 0; i < run.length - 1; i++) {
          const [a, b] = [run[i], run[i + 1]];
          const steps = Math.max(1, Math.ceil(Math.hypot((b[0] - a[0]) * 88, (b[1] - a[1]) * 111)));
          for (let k = 0; k < steps; k++) {
            const t = k / steps;
            const lon = a[0] + (b[0] - a[0]) * t, lat = a[1] + (b[1] - a[1]) * t;
            pts.push(new THREE.Vector3(proj.x(lon), surf(lat, lon) + 30, proj.z(lat)));
          }
        }
        const last = run[run.length - 1];
        pts.push(new THREE.Vector3(proj.x(last[0]), surf(last[1], last[0]) + 30, proj.z(last[1])));
        for (let i = 0; i < pts.length - 1; i++) segs.push(pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z);
        if (named[fay.ad] && !faultLabels.some((l) => l.userData.ad === fay.ad)) {
          const mid = pts[Math.floor(pts.length / 2)];
          const l = labels.label(named[fay.ad], { px: 11, color: col, anchor: [0, 0.5] });
          l.userData.ad = fay.ad;
          l.position.copy(mid).add(new THREE.Vector3(600, 0, 0));
          fg.add(l);
          faultLabels.push(l);
        }
      }
      run = [];
    };
    for (const c of fay.c) {
      if (inBox(c)) run.push(c);
      else flush();
    }
    flush();
  }
  const sg = new LineSegmentsGeometry();
  sg.setPositions(segs);
  fg.add(new LineSegments2(sg, fm));
  group.add(fg);

  // Derinlik cetveli Briones'te: 0–20 km, 1:1
  const ruler = new THREE.Group();
  const rm = lines.mat(palette.ink, 1.4);
  const rs = [0, 200, 0, 0, -20000, 0];
  for (const km of [0, 10, 20]) {
    rs.push(-500, -km * 1000, 0, 500, -km * 1000, 0);
    const l = labels.label(`${km} km`, { px: 11, anchor: [0, 0.5] });
    l.position.set(700, -km * 1000, 0);
    ruler.add(l);
  }
  const rl = labels.label({ tr: 'Briones\nderinlik 1:1 (abartısız)', en: 'Briones\ndepth 1:1 (no exaggeration)' }, { px: 12, weight: 500, anchor: [0.5, 1] });
  rl.position.set(0, -21500, 0);
  ruler.add(rl);
  const rg = new LineSegmentsGeometry();
  rg.setPositions(rs);
  ruler.add(new LineSegments2(rg, rm));
  group.add(ruler);
  return { group, items };
}

// ── Kret salınımı: TEMSİLÎ, simülasyon değil; genlik abartılı. f0 ≈ 1 Hz (Tablo 5, 6) ──
export function createSway({ briones, local, proj, f, palette, labels, lines }) {
  // Kret ekseni: OSM çizgisi (memba kenarı) boyunca, 218° yönünde 3DEP'in en yüksek noktasına kaydırılır
  const c = briones.kret_osm.c.map(([lon, lat]) => new THREE.Vector3(proj.x(lon), 0, proj.z(lat)));
  const cum = [0];
  for (let i = 1; i < c.length; i++) cum.push(cum[i - 1] + c[i].distanceTo(c[i - 1]));
  const L = 626.7; // kret uzunluğu (makale metni, 2.056 ft); GD uçtan (sol yaslanma) itibaren
  const at = (s) => {
    for (let i = 1; i < c.length; i++) {
      if (cum[i] >= s) return c[i - 1].clone().lerp(c[i], (s - cum[i - 1]) / (cum[i] - cum[i - 1]));
    }
    return c[c.length - 1].clone();
  };
  const n = 105;
  const offs = [], base = [];
  for (let k = 0; k <= n; k++) {
    const p = at((L * k) / n);
    let best = 0, bh = -1e9;
    for (let o = 0; o <= 60; o += 2) {
      const h = local.heightAt(p.x + f.dv.x * o, p.z + f.dv.z * o);
      if (h > bh) { bh = h; best = o; }
    }
    offs.push(best);
    base.push(p);
  }
  const sm = offs.map((_, k) => {
    let s = 0, w = 0;
    for (let j = -4; j <= 4; j++) { const v = offs[k + j]; if (v != null) { s += v; w++; } }
    return s / w;
  });
  const axis = base.map((p, k) => p.add(f.dv.clone().multiplyScalar(sm[k])).setY(182));
  const phi = axis.map((_, k) => Math.sin((Math.PI * k) / n)); // birinci mod biçimi: temsilî yarım sinüs
  const A = 14; // m, ABARTILI (gerçek genlik mm–cm mertebesi)

  const group = new THREE.Group();
  group.name = 'kret-salinim';
  const rest = lines.line(axis, lines.mat(palette.ink, 1.3, { dashed: true, dashSize: 6, gapSize: 4, opacity: 0.8 }));
  group.add(rest);
  const envM = lines.mat(palette.accent, 1, { dashed: true, dashSize: 3, gapSize: 5, opacity: 0.55 });
  const env = [1, -1].map((sg) => lines.line(axis.map((p, k) => p.clone().addScaledVector(f.dv, sg * A * phi[k])), envM));
  env.forEach((e) => group.add(e));
  const moving = lines.line(axis, lines.mat(palette.accent, 4.5));
  group.add(moving);
  const lab = labels.label(
    {
      tr: 'birinci mod, f0 ≈ 1 Hz (Tablo 5, 6)\ntemsilî, simülasyon değil · genlik abartılı',
      en: 'first mode, f0 ≈ 1 Hz (Tables 5, 6)\nrepresentative, not a simulation · amplitude exaggerated',
    },
    { px: 12, anchor: [0.5, 0] },
  );
  lab.position.copy(axis[Math.round(n * 0.22)]).add(new THREE.Vector3(0, 44, 0)); // Loc2 etiketlerinden uzakta
  group.add(lab);

  // Loc2'nin kret boyunca yeri (salınımda onu da taşı)
  const s2 = briones.sensorler.noktalar.find((s) => s.id === 'loc2');
  const p2 = new THREE.Vector3(proj.x(s2.lon), 0, proj.z(s2.lat));
  let k2 = 0, dmin = 1e9;
  axis.forEach((p, k) => { const d = Math.hypot(p.x - p2.x, p.z - p2.z); if (d < dmin) { dmin = d; k2 = k; } });

  let lastQ = NaN;
  /** q: −1..1 anlık genlik katsayısı. Dönüş: Loc2 için yatay ötelenme vektörü. */
  function set(q) {
    if (q !== lastQ) {
      lastQ = q;
      // LineGeometry tamponunu yerinde güncelle (her kare yeni tampon ayırma)
      const ib = moving.geometry.attributes.instanceStart.data;
      const arr = ib.array;
      for (let k = 0; k <= n; k++) {
        const d = A * phi[k] * q;
        const x = axis[k].x + f.dv.x * d, y = axis[k].y, z = axis[k].z + f.dv.z * d;
        if (k < n) arr.set([x, y, z], k * 6);
        if (k > 0) arr.set([x, y, z], (k - 1) * 6 + 3);
      }
      ib.needsUpdate = true;
    }
    return f.dv.clone().multiplyScalar(A * phi[k2] * q);
  }
  return { group, set, env, moving, label: lab };
}

export { setOpacity };
