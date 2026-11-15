// En büyük kesit (istasyon 15+50): kırpma düzlemi, kesit kapağı, Şekil 2a zonları, temel tabakaları.
//
// ŞEKİL 2a'DAN ÇİZİLDİ, YAKLAŞIK. Poligonlar Ilgac vd. (2025) Şekil 2a'nın (1:1 ölçek) piksellerinden
// sayısallaştırıldı: kot ekseni 180 m → y 102,5 px, 75 m → y 437,5 px (3,19 px/m); yatay aynı ölçek,
// baraj ekseni x 853 px. Sitede sayı olarak yalnız şekilde YAZAN değerler kullanılır (176 m, kret 180 m, eksen).
//
// Kesit yeri (Şekil 2b'den, yaklaşık): istasyonlar sağ yaslanmada 0+00'dan başlar (kuzeybatı), sol yaslanma ~24+80
// (OSM kret çizgisinin güneydoğu ucu). 15+50 → GD uçtan kret boyunca ~(24,8 − 15,5) × 30,48 ≈ 283 m.
// Eksen noktası OSM çizgisinin (memba kenarında) 28 m mansabında: Şekil 2a dış hattı burada 3DEP profiline
// en iyi oturuyor (mansap şevinde ~3 m KOH). Kesit doğrultusu 218° (Şekil 1, kanal 4: enine, akış yönü).
import * as THREE from 'three';
import { SU_KOTU, TABAN } from './terrain.js';

const K = 335 / 105; // px/m
const U = (x) => (x - 853) / K;
const E = (y) => 180 - (y - 102.5) / K;
const ue = (pts) => pts.map(([x, y]) => [U(x), E(y)]);

// ── Şekil 2a sayısallaştırması (px) ──
const DIS = [[97, 346], [175, 320], [200, 312.5], [430, 235], [440, 236], [822.5, 102.5], [877.5, 102.5], [1132.5, 195], [1150, 197.5], [1300, 251], [1360, 269], [1422.5, 290], [1667.5, 292.5], [1875, 350], [1897.5, 362.5], [1925, 374]];
const KAYA = [[97, 346], [140, 350], [185, 355], [205, 360], [245, 358], [280, 352.5], [400, 362.5], [500, 367.5], [575, 377.5], [700, 382.5], [765, 382.5], [850, 389], [900, 389], [975, 379], [1050, 372.5], [1200, 370], [1250, 370], [1450, 370], [1500, 370], [1550, 382.5], [1600, 387.5], [1700, 389], [1740, 402.5], [1775, 404], [1850, 395], [1900, 389], [1925, 374]];
const ZON = {
  govde: [...DIS, ...KAYA.slice().reverse().slice(1, -1)],
  zon1: [[822.5, 102.5], [877.5, 102.5], [1132.5, 195], [945, 290], [902.5, 337.5], [849, 337.5], [702.5, 193]],
  zon1Berm: [[1300, 349], [1422.5, 290], [1667.5, 292.5], [1875, 350], [1882, 359]],
  zon3BA: [[452, 231], [822.5, 102.5], [852, 135], [590, 229]],
  zon3Alv: [[97, 346], [175, 320], [200, 312.5], [430, 235], [440, 236], [452, 231], [590, 229], [262, 343], [245, 358], [205, 360], [185, 355]],
  zon1Topuk: [[97, 346], [175, 320], [198, 335], [160, 335], [185, 355], [140, 350]],
  filtre: [[258, 343], [872, 127], [876, 133], [266, 349]],
  dren: [[262, 343], [1300, 347], [1890, 358], [1892, 362], [1300, 351], [270, 349]],
  riprap: [[440, 236], [822.5, 102.5], [823, 106], [441, 239.5]],
};
const OZGUN_ZEMIN = [[85, 297.5], [550, 310], [700, 315], [830, 322.5], [900, 326], [1000, 331.5], [1150, 347.5], [1200, 352.5], [1275, 352.5], [1315, 335], [1400, 335], [1500, 352.5], [1550, 370], [1650, 372.5], [1800, 372.5], [1900, 370], [1940, 360]];

export const SEKIL_U = [U(85), U(1940)]; // şeklin yatay kapsamı (m)

/** Kesit çerçevesi: eksen noktası A, mansap birim vektörü dv, KB birim vektörü nw (kırpılan taraf). */
export function sectionFrame(A) {
  const az = (218 * Math.PI) / 180;
  const dv = new THREE.Vector3(Math.sin(az), 0, -Math.cos(az));
  const nw = new THREE.Vector3(-dv.z, 0, dv.x); // dv × y: kesit düzleminin normali, KB'ye bakar
  const m = new THREE.Matrix4().makeBasis(dv, new THREE.Vector3(0, 1, 0), nw).setPosition(A.x, 0, A.z);
  const world = (u, e, a = 0) => new THREE.Vector3(A.x + dv.x * u + nw.x * a, e, A.z + dv.z * u + nw.z * a);
  return { A, dv, nw, m, world };
}

/** Kırpma düzlemi: KB tarafında, kesitten d metre ötesi kırpılır. */
export function setCut(plane, f, d) {
  plane.normal.copy(f.nw).negate();
  plane.constant = f.nw.dot(f.A) + d;
}

/** Hareketli kesit kapağı: düzlemin araziyi kestiği çizginin altı (kaya) ve rezervuar şeridi. */
export function createCap(local, f, palette, cols = 1400) {
  const n = cols + 1;
  const mk = (color) => {
    const pos = new Float32Array(n * 2 * 3);
    const idx = [];
    for (let k = 0; k < cols; k++) {
      const a = k * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, clippingPlanes: [] }));
    mesh.frustumCulled = false;
    return mesh;
  };
  const ground = mk(palette.rock);
  const water = mk(palette.worldWater);
  const group = new THREE.Group();
  group.add(ground, water);
  group.name = 'kesit-kapak';
  const b = local.bounds;
  const corners = [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1]];
  const along = (x, z) => f.nw.x * (x - f.A.x) + f.nw.z * (z - f.A.z);
  const dMax = Math.max(...corners.map(([x, z]) => along(x, z))) + 5;
  const dMin = Math.min(...corners.map(([x, z]) => along(x, z))) - 5;

  function uRange(d) {
    // çizgi P(u) = A + nw d + dv u; karo dikdörtgeniyle kesişim
    let lo = -1e9, hi = 1e9;
    const px = f.A.x + f.nw.x * d, pz = f.A.z + f.nw.z * d;
    for (const [p, v, mn, mx] of [[px, f.dv.x, b.x0, b.x1], [pz, f.dv.z, b.z0, b.z1]]) {
      const t1 = (mn - p) / v, t2 = (mx - p) / v;
      lo = Math.max(lo, Math.min(t1, t2));
      hi = Math.min(hi, Math.max(t1, t2));
    }
    return [lo + 0.01, hi - 0.01];
  }

  let lastD = NaN;
  function update(d) {
    group.visible = d < dMax && d > dMin;
    if (!group.visible || d === lastD) return;
    lastD = d;
    const [lo, hi] = uRange(d);
    const gp = ground.geometry.attributes.position.array, wp = water.geometry.attributes.position.array;
    for (let k = 0; k <= cols; k++) {
      const u = lo + ((hi - lo) * k) / cols;
      const p = f.world(u, 0, d);
      let h = local.heightAt(p.x, p.z);
      if (Number.isNaN(h)) h = TABAN;
      const wt = local.inWater(p.x, p.z) && h < SU_KOTU ? SU_KOTU : h;
      gp.set([p.x, h, p.z, p.x, TABAN, p.z], k * 6);
      wp.set([p.x, wt, p.z, p.x, h, p.z], k * 6);
    }
    ground.geometry.attributes.position.needsUpdate = true;
    water.geometry.attributes.position.needsUpdate = true;
  }
  return { group, update, dMax, dMin };
}

/** Şekil 2a zonları kesit yüzünde (kırpılmaz; düzlemin birkaç cm önünde). */
export function createZones(f, palette, local) {
  const group = new THREE.Group();
  group.name = 'sekil-2a';
  const mats = [];
  const mix = (c) => {
    const m = new THREE.MeshBasicMaterial({ color: c.clone(), side: THREE.DoubleSide });
    m.userData.target = c.clone();
    mats.push(m);
    return m;
  };
  let layer = 1;
  const poly = (pts, color) => {
    const shape = new THREE.Shape(ue(pts).map(([u, e]) => new THREE.Vector2(u, e)));
    const g = new THREE.ShapeGeometry(shape);
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0.08 * layer++));
    g.applyMatrix4(f.m);
    const mesh = new THREE.Mesh(g, mix(color));
    group.add(mesh);
    return mesh;
  };
  const ink = palette.ink;
  const tint = (a, b, t) => a.clone().lerp(b, t);

  // Rezervuar kesiti: su düzleminden (3DEP 174,5 m) memba şevine ve şeklin memba zeminine;
  // şeklin dışında (memba) taban şematik: düz uzatılıp karşı kıyıya bağlanır.
  const uToe = U(97), eToe = E(346);
  let uShore = SEKIL_U[0] - 120;
  for (let u = uToe; u > uToe - 3000; u -= 2) {
    const p = f.world(u, 0, 0);
    const h = local.heightAt(p.x, p.z);
    if (Number.isNaN(h)) { uShore = u; break; }
    if (h > SU_KOTU + 0.2) { uShore = u; break; }
  }
  // memba şevi 174,5 m'yi kestiği nokta (DIS dizisinin 440→822,5 parçası)
  const [sx0, sy0] = [440, 236], [sx1, sy1] = [822.5, 102.5];
  const yW = 102.5 + (180 - SU_KOTU) * K;
  const xW = sx0 + ((yW - sy0) / (sy1 - sy0)) * (sx1 - sx0);
  const suPts = [[U(xW), SU_KOTU]];
  for (const [x, y] of DIS.slice(0, 5).reverse()) suPts.push([U(x), E(y)]);
  const flatEnd = Math.min(uToe - 1, uShore + Math.min(160, (uToe - uShore) * 0.5));
  suPts.push([flatEnd, eToe], [uShore, SU_KOTU]);
  {
    const shape = new THREE.Shape(suPts.map(([u, e]) => new THREE.Vector2(u, e)));
    const g = new THREE.ShapeGeometry(shape);
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0.08 * layer++));
    g.applyMatrix4(f.m);
    group.add(new THREE.Mesh(g, mix(palette.worldWater)));
  }

  poly(ZON.govde, palette.zone2);
  poly(ZON.zon3Alv, tint(palette.zone3, palette.paper, 0.4));
  poly(ZON.zon3BA, palette.zone3);
  poly(ZON.zon1, palette.zone1);
  poly(ZON.zon1Berm, palette.zone1);
  poly(ZON.zon1Topuk, palette.zone1);
  poly(ZON.dren, palette.zoneFilter);
  poly(ZON.filtre, palette.zoneFilter);
  poly(ZON.riprap, tint(palette.zone3, ink, 0.45));

  // Çizgiler: zon sınırları, kaya hattı, özgün zemin (kesikli), 176 m su çizgisi
  const lineZ = 0.08 * layer++ + 0.1;
  const lmat = (c, dashed) => {
    const m = dashed
      ? new THREE.LineDashedMaterial({ color: c.clone(), dashSize: 7, gapSize: 4 })
      : new THREE.LineBasicMaterial({ color: c.clone() });
    m.userData.target = c.clone();
    mats.push(m);
    return m;
  };
  const line = (pts, mat, close = false) => {
    const v = ue(pts).map(([u, e]) => f.world(u, e, lineZ));
    if (close) v.push(v[0]);
    const g = new THREE.BufferGeometry().setFromPoints(v);
    const l = new THREE.Line(g, mat);
    if (mat.isLineDashedMaterial) l.computeLineDistances();
    group.add(l);
    return l;
  };
  // Aynı renkteki çizgiler tek LineSegments'te (çizim çağrısı bütçesi)
  const segs = (polys, mat) => {
    const v = [];
    for (const [pts, close] of polys) {
      const w = ue(pts).map(([u, e]) => f.world(u, e, lineZ));
      if (close) w.push(w[0]);
      for (let i = 0; i < w.length - 1; i++) v.push(w[i], w[i + 1]);
    }
    group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(v), mat));
  };
  segs(['zon1', 'zon1Berm', 'zon3BA', 'zon3Alv', 'filtre', 'dren'].map((k) => [ZON[k], true]), lmat(tint(ink, palette.paper, 0.35)));
  segs([[DIS], [[[85, 345], ...KAYA, [1940, 375]]]], lmat(ink));
  line(OZGUN_ZEMIN, lmat(tint(palette.accent, ink, 0.4), true));
  // 176 m (Şekil 2a "normal max. W.S. elev 176 m")
  const y176 = 102.5 + 4 * K;
  const x176 = sx0 + ((y176 - sy0) / (sy1 - sy0)) * (sx1 - sx0);
  const u176a = Math.max(uShore, SEKIL_U[0] - 200);
  {
    const g = new THREE.BufferGeometry().setFromPoints([f.world(u176a, 176, lineZ), f.world(U(x176), 176, lineZ)]);
    group.add(new THREE.Line(g, lmat(palette.accent)));
  }
  // Kot ekseni (şekildeki gibi 75–180 m, 15 m aralık), şeklin mansap ucunda
  const uR = U(1960);
  const ticks = [];
  for (let e = 75; e <= 180; e += 15) ticks.push(f.world(uR, e, lineZ), f.world(uR + 6, e, lineZ));
  ticks.push(f.world(uR, 75, lineZ), f.world(uR, 180, lineZ));
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks), lmat(ink)));

  /** k: 0 = kapak rengi (görünmez), 1 = şekil renkleri. Saydamlık yerine renk karışımı: üst üste poligonlar bozulmasın. */
  function setMix(k, base) {
    group.visible = k > 0.002;
    for (const m of mats) m.color.copy(base).lerp(m.userData.target, k);
  }

  // [u, e, çapa x, çapa y]: etiketler zonların ve çizgilerin üstüne binmesin diye çoğu suya/havaya yaslanır
  const etiket = {
    zon1: [U(853), E(215), 0.5, 0.5], zon1Berm: [U(1560), E(322), 0.5, 0.5], zon2: [U(640), E(285), 0.5, 0.5],
    zon3BA: [-62, 166, 1, 0.5], zon3Alv: [-170, 99, 0.5, 0.5], riprap: [-118, 145, 1, 0.5], filtre: [12, 171, 0, 0.5],
    kret: [-4, 184, 0, 0], su176: [-34, 176.6, 1, 0], orinda: [U(620), E(420), 0.5, 0.5], kaya: [135, 87, 0, 1],
    ozgun: [60, 101, 0.5, 1], memba: [-265, 140, 0, 0.5], mansap: [U(1820), 150, 1, 0.5], not: [U(853), 66, 0.5, 1],
  };
  return { group, setMix, etiket, uShore, uR };
}

/**
 * Temel: Orinda formasyonu ŞEMATİK tabakalar (Şekil 3'e göre: killitaş/siltaşı, kumtaşı, konglomera;
 * antiklinal kıvrım, eksen altında killitaş). Kalınlık ve eğrilik temsilî; Şekil 3 istasyon 8+00 kesitidir.
 */
export function createStrata(f, palette) {
  const u0 = SEKIL_U[0] + 25, u1 = SEKIL_U[1] - 4;
  const top = (u) => {
    const pts = ue([[85, 345], ...KAYA, [1940, 375]]);
    for (let i = 1; i < pts.length; i++) {
      if (u <= pts[i][0]) {
        const t = (u - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
        return pts[i - 1][1] + t * (pts[i][1] - pts[i - 1][1]);
      }
    }
    return pts[pts.length - 1][1];
  };
  const C = 140, R = 36;
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= C; i++) {
    const u = u0 + ((u1 - u0) * i) / C;
    const t = top(u) - 0.4;
    for (let j = 0; j <= R; j++) {
      const e = t - ((t - TABAN) * j) / R;
      const p = f.world(u, e, 0.05);
      pos.push(p.x, p.y, p.z);
      uvs.push(u, e);
    }
  }
  for (let i = 0; i < C; i++) {
    for (let j = 0; j < R; j++) {
      const a = i * (R + 1) + j, b = a + R + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aUE', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  const base = palette.rock;
  const uni = {
    cKil: { value: base.clone().lerp(palette.ink, 0.28) },
    cKum: { value: base.clone().lerp(palette.paper, 0.45) },
    cKong: { value: base.clone().lerp(palette.goldDeep, 0.45) },
    cHat: { value: palette.ink.clone() },
    cBase: { value: base.clone() },
    uMix: { value: 0 },
    uRange: { value: new THREE.Vector2(u0, u1) },
  };
  const mat = new THREE.MeshBasicMaterial({ color: base, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'attribute vec2 aUE;\nvarying vec2 vUE;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUE = aUE;');
    sh.fragmentShader = `uniform vec3 cKil, cKum, cKong, cHat, cBase; uniform float uMix; uniform vec2 uRange; varying vec2 vUE;\n`
      + sh.fragmentShader.replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `float uu = vUE.x + 15.0;
        // antiklinal: eksen altında yukarı bükülmüş, kanatlarda eğimli tabakalar (temsilî)
        float s = vUE.y + uu * uu / 2600.0 + 3.0 * sin(uu / 70.0);
        float k = s / 9.0;
        float id = floor(k);
        float m = mod(id, 5.0);
        vec3 c = m < 1.5 ? cKil : (m < 2.5 ? cKum : (m < 3.5 ? cKil : (m < 4.5 ? cKong : cKum)));
        float w = fwidth(k);
        float lineK = 1.0 - smoothstep(0.0, w * 1.4, min(fract(k), 1.0 - fract(k)));
        c = mix(c, cHat, lineK * 0.35);
        float edgeF = smoothstep(uRange.x, uRange.x + 60.0, vUE.x) * (1.0 - smoothstep(uRange.y - 30.0, uRange.y, vUE.x));
        edgeF *= smoothstep(${TABAN.toFixed(1)}, ${TABAN.toFixed(1)} + 25.0, vUE.y);
        vec4 diffuseColor = vec4(mix(cBase, c, uMix * edgeF), opacity);`,
      );
  };
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'temel-tabakalar';
  function setMix(k) {
    uni.uMix.value = k;
    mesh.visible = k > 0.002;
  }
  return { mesh, setMix, swatches: { kil: uni.cKil.value, kum: uni.cKum.value, kong: uni.cKong.value } };
}
