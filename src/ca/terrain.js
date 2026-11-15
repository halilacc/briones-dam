// Kaliforniya kabartması: USGS pafta kâğıdı görünümü.
// Birim km (x doğu, y yukarı, z güney). Gölgeleme, eşyükselti, kıyı ve sınır çizgileri dokudan (shader);
// geometri yalnız siluet içindir. Izgara Briones çevresinde sıklaşır (dalışta kaba üçgen görünmesin),
// Körfez kutusunda yükseklik ve gölge ince DEM'den (dem_bolge, ~150 m) gelir.
import * as THREE from 'three';
import { loadDem } from '../geo.js';

export const EXAG = 10; // düşey abartma
const Y = EXAG / 1000; // m → km × abartma
const LIGHT_AZ = 340; // gölge ışığı (derece, kuzeyden saat yönünde): eğik bakışta ekranın sol üstünden gelir
const LIGHT_ALT = 45;
const FLAT = Math.sin(LIGHT_ALT * Math.PI / 180);

export async function buildTerrain({ arazi, sinir, proj, palette, mobile, focus }) {
  const [ca, bolge] = await Promise.all([loadDem(arazi.ca), loadDem(arazi.bolge)]);
  const [W, S, E, N] = ca.kutu;
  const [bW, bS, bE, bN] = bolge.kutu;
  const X = (lon) => proj.x(lon) / 1000;
  const Z = (lat) => proj.z(lat) / 1000;

  // ── Izgara: Cauchy yoğunluğuyla Briones'te ~7 kat sık ──
  const nx = mobile ? 340 : 640;
  const nz = mobile ? 320 : 600;
  const us = warp(nx, (focus.lon - W) / (E - W));
  const vs = warp(nz, (N - focus.lat) / (N - S)); // v kuzeyden güneye

  const bw = (lat, lon) => {
    // ince DEM ağırlığı: kutunun içinde 1, kenarda %6'lık bantta yumuşak geçiş
    const a = Math.min(lon - bW, bE - lon) / (bE - bW);
    const b = Math.min(lat - bS, bN - lat) / (bN - bS);
    return smooth(0, 0.06, Math.min(a, b));
  };
  // Su maskeleri: NoData (deniz) + 3DEP'in deniz düzeyinde düzleştirdiği su yüzeyleri (San Pablo Körfezi, tuz havuzları)
  // ince DEM'de düzleştirilmiş su tam sabit değil: kaba DEM'in suyu + ≤ 3 m ince piksel su sayılır
  const caWet = waterMask(ca, 1);
  { // Suisun/Carquinez gibi 1–3 m'ye düzleştirilmiş sular: Natural Earth poligonu bunları oyuyor.
    // Poligon dışı, ≤ 3 m, Nevada sınırının batısında ve Oregon–Meksika arasında kalan kara = su.
    const g = polyCanvas(sinir, ca.kutu, ca.w, ca.h).getContext('2d').getImageData(0, 0, ca.w, ca.h).data;
    for (let j = 0; j < ca.h; j++) for (let i = 0; i < ca.w; i++) {
      const k = j * ca.w + i, v = ca.heights[k];
      const lat = N - ((j + 0.5) / ca.h) * (N - S), lon = W + ((i + 0.5) / ca.w) * (E - W);
      if (g[k * 4] < 128 && v <= 3 && lon < -120 && lat > 32.6 && lat < 41.9) caWet[k] = 1;
    }
  }
  const wet = (dem, m, lat, lon) => {
    const [w0, s0, e0, n0] = dem.kutu;
    const i = Math.min(Math.max(Math.floor(((lon - w0) / (e0 - w0)) * dem.w), 0), dem.w - 1);
    const j = Math.min(Math.max(Math.floor(((n0 - lat) / (n0 - s0)) * dem.h), 0), dem.h - 1);
    return m[j * dem.w + i] === 1;
  };
  const bWet = new Uint8Array(bolge.w * bolge.h);
  for (let j = 0; j < bolge.h; j++) for (let i = 0; i < bolge.w; i++) {
    const k = j * bolge.w + i, v = bolge.heights[k];
    const lat = bN - ((j + 0.5) / bolge.h) * (bN - bS), lon = bW + ((i + 0.5) / bolge.w) * (bE - bW);
    bWet[k] = Number.isNaN(v) || (v <= 3 && wet(ca, caWet, lat, lon)) ? 1 : 0;
  }
  const elev = (lat, lon) => {
    let h = wet(ca, caWet, lat, lon) ? NaN : ca.sample(lat, lon);
    const w = bw(lat, lon);
    if (w > 0) {
      const hb = wet(bolge, bWet, lat, lon) ? NaN : bolge.sample(lat, lon);
      h = w >= 1 ? hb : (Number.isNaN(h) ? 0 : h) * (1 - w) + (Number.isNaN(hb) ? 0 : hb) * w;
    }
    return h; // NaN = deniz
  };

  const nv = nx * nz;
  const pos = new Float32Array(nv * 3);
  const uv = new Float32Array(nv * 2);
  const ys = new Float32Array(nv); // heightAt için
  const land = new Uint8Array(nv);
  for (let j = 0; j < nz; j++) {
    const v = vs[j], lat = N - v * (N - S), z = Z(lat);
    for (let i = 0; i < nx; i++) {
      const u = us[i], lon = W + u * (E - W), k = j * nx + i;
      const h = elev(lat, lon);
      const isLand = !Number.isNaN(h);
      // kıyı altındaki çukurlar (Death Valley, Salton) 0'a kırpılır: deniz düzlemi altlarında kalmasın
      const edge = smooth(0, 0.025, Math.min(u, 1 - u, v, 1 - v)); // kutu kenarında düzleşir
      const y = isLand ? Math.max(h, 0) * Y * edge : 0;
      pos[k * 3] = X(lon); pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      uv[k * 2] = u; uv[k * 2 + 1] = v;
      ys[k] = y; land[k] = isLand ? 1 : 0;
    }
  }
  // Yalnız karaya değen hücreler (1 hücre genişletilmiş); denizi tek düzlem çizer.
  const keep = new Uint8Array((nx - 1) * (nz - 1));
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const k = j * nx + i;
    if (land[k] | land[k + 1] | land[k + nx] | land[k + nx + 1]) {
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const jj = j + dj, ii = i + di;
        if (jj >= 0 && ii >= 0 && jj < nz - 1 && ii < nx - 1) keep[jj * (nx - 1) + ii] = 1;
      }
    }
  }
  const idx = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (!keep[j * (nx - 1) + i]) continue;
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  geo.computeBoundingSphere();

  // ── Dokular ──
  const kx = proj.x(proj.lon0 + 1) / 1; // m / derece (doğu)
  const kz = -proj.z(proj.lat0 + 1);     // m / derece (kuzey)
  const caInfo = infoTexture(ca, caWet, ((E - W) / ca.w) * kx, ((N - S) / ca.h) * kz, 4, true);
  const bInfo = infoTexture(bolge, bWet, ((bE - bW) / bolge.w) * kx, ((bN - bS) / bolge.h) * kz, 2.2, false);
  const caH = heightTexture(ca);
  const bH = heightTexture(bolge);
  const mask = maskTexture(sinir, ca.kutu, mobile ? 1024 : 2048);

  const material = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uHc: { value: null }, uIc: { value: null }, uHb: { value: null }, uIb: { value: null }, uMask: { value: null },
      uBoxB: { value: new THREE.Vector4((bW - W) / (E - W), (N - bN) / (N - S), (bE - bW) / (E - W), (bN - bS) / (N - S)) },
      uLat: { value: new THREE.Vector2(N, S) },
      uFlat: { value: FLAT },
      cLand: { value: palette.worldLand }, cGold: { value: palette.gold }, cHigh: { value: palette.worldLandHigh },
      cSea: { value: palette.worldSea }, cPaper: { value: palette.paper }, cContour: { value: palette.worldContour },
      cInk: { value: palette.ink },
    }]),
    vertexShader: VERT,
    fragmentShader: FRAG,
    fog: true,
    polygonOffset: true, // faylar ve işaretler yüzeyin önünde kalsın
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  // merge() dokuları klonlar; aynı nesneleri doğrudan ver
  Object.assign(material.uniforms, {
    uHc: { value: caH }, uIc: { value: caInfo }, uHb: { value: bH }, uIb: { value: bInfo }, uMask: { value: mask },
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.name = 'arazi';

  // Deniz: kutunun tamamını kaplayan düz düzlem, aynı malzeme (kıyı çizgisi ve kenar solması dahil)
  const seaGeo = new THREE.PlaneGeometry(X(E) - X(W), Z(S) - Z(N), 1, 1);
  seaGeo.rotateX(-Math.PI / 2);
  seaGeo.translate((X(E) + X(W)) / 2, -0.03, (Z(S) + Z(N)) / 2);
  { // PlaneGeometry uv'si v=0 güneyde; bizde v=0 kuzey
    const a = seaGeo.attributes.uv;
    for (let i = 0; i < a.count; i++) a.setY(i, 1 - a.getY(i));
  }
  const sea = new THREE.Mesh(seaGeo, material);
  sea.name = 'deniz';
  sea.renderOrder = -1;

  const group = new THREE.Group();
  group.name = 'environment';
  group.add(sea, mesh);

  /** Izgara yüzeyiyle tutarlı yükseklik (km, abartılı). İşaretlerin tabanı için. */
  function heightAt(lat, lon) {
    const u = (lon - W) / (E - W), v = (N - lat) / (N - S);
    const i = Math.min(Math.max(search(us, u), 0), nx - 2);
    const j = Math.min(Math.max(search(vs, v), 0), nz - 2);
    const tx = clamp01((u - us[i]) / (us[i + 1] - us[i]));
    const ty = clamp01((v - vs[j]) / (vs[j + 1] - vs[j]));
    const k = j * nx + i;
    return (ys[k] * (1 - tx) + ys[k + 1] * tx) * (1 - ty) + (ys[k + nx] * (1 - tx) + ys[k + nx + 1] * tx) * ty;
  }

  return { group, heightAt, triangles: idx.length / 3 + 2, textures: [caInfo, bInfo, caH, bH, mask] };
}

// ── yardımcılar ──

function smooth(e0, e1, x) {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
}
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);

/** n noktalı [0,1] ızgarası; yoğunluk 1 + A / (1 + ((u-u0)/σ)²) (kapalı biçimli integral). */
function warp(n, u0, A = 6, s = 0.02) {
  const F = (u) => u + A * s * (Math.atan((u - u0) / s) - Math.atan(-u0 / s));
  const total = F(1);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const target = (i / (n - 1)) * total;
    let lo = 0, hi = 1;
    for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (F(m) < target) lo = m; else hi = m; }
    out[i] = (lo + hi) / 2;
  }
  out[0] = 0; out[n - 1] = 1;
  return out;
}

/** Artan dizide a[i] ≤ x < a[i+1] olan i. */
function search(a, x) {
  let lo = 0, hi = a.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= x) lo = m; else hi = m; }
  return lo;
}

/** RGBA8: R = kabartma gölgesi (Lambert, düz = sin(yükseklik açısı)), G = kara, B = denize yakınlık (~5 km bulanık). */
function infoTexture(dem, wetMask, dxm, dzm, zf, withNearSea) {
  const { w, h, heights } = dem;
  const H = (i, j) => {
    const v = heights[Math.min(Math.max(j, 0), h - 1) * w + Math.min(Math.max(i, 0), w - 1)];
    return Number.isNaN(v) ? 0 : v;
  };
  const az = (LIGHT_AZ * Math.PI) / 180, alt = (LIGHT_ALT * Math.PI) / 180;
  const lx = Math.cos(alt) * Math.sin(az), ly = Math.cos(alt) * Math.cos(az), lz = Math.sin(alt);
  const data = new Uint8Array(w * h * 4);
  const sea = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i;
    const gx = ((H(i + 1, j) - H(i - 1, j)) / (2 * dxm)) * zf;
    const gy = ((H(i, j - 1) - H(i, j + 1)) / (2 * dzm)) * zf; // satır 0 kuzey: kuzeye doğru eğim
    const len = Math.hypot(gx, gy, 1);
    const s = Math.max(0, (-gx * lx - gy * ly + lz) / len);
    const isSea = wetMask[k] === 1;
    data[k * 4] = Math.round(Math.min(s, 1) * 255);
    data[k * 4 + 1] = isSea ? 0 : 255;
    data[k * 4 + 3] = 255;
    sea[k] = isSea ? 1 : 0;
  }
  if (withNearSea) {
    const b = boxBlur(boxBlur(sea, w, h, 3), w, h, 3);
    for (let k = 0; k < w * h; k++) data[k * 4 + 2] = Math.round(Math.min(b[k] * 4, 1) * 255);
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}

/**
 * 1 = su. NoData (deniz) ya da 3DEP'in tam 0 m'ye düzleştirdiği su yüzeyi (Körfez kuzeyi, tuz havuzları):
 * (2r+1)² penceresi tümüyle 0 olan çekirdek ve çevresi. 1–3 m sabit pencereler ovada da çıkıyor, kullanılmadı.
 */
function waterMask({ w, h, heights }, r) {
  const m = new Uint8Array(w * h);
  const core = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i, v = heights[k];
    if (Number.isNaN(v)) { m[k] = 1; continue; }
    if (v !== 0 || i < r || j < r || i >= w - r || j >= h - r) continue;
    let same = true;
    for (let dj = -r; dj <= r && same; dj++) for (let di = -r; di <= r; di++) if (heights[k + dj * w + di] !== v) { same = false; break; }
    if (same) core[k] = 1;
  }
  for (let j = r; j < h - r; j++) for (let i = r; i < w - r; i++) {
    const k = j * w + i;
    if (!core[k]) continue;
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) m[k + dj * w + di] = 1;
  }
  return m;
}

function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    let acc = 0;
    for (let i = -r; i <= r; i++) acc += src[j * w + Math.min(Math.max(i, 0), w - 1)];
    for (let i = 0; i < w; i++) {
      tmp[j * w + i] = acc / (2 * r + 1);
      acc += src[j * w + Math.min(i + r + 1, w - 1)] - src[j * w + Math.max(i - r, 0)];
    }
  }
  for (let i = 0; i < w; i++) {
    let acc = 0;
    for (let j = -r; j <= r; j++) acc += tmp[Math.min(Math.max(j, 0), h - 1) * w + i];
    for (let j = 0; j < h; j++) {
      out[j * w + i] = acc / (2 * r + 1);
      acc += tmp[Math.min(j + r + 1, h - 1) * w + i] - tmp[Math.max(j - r, 0) * w + i];
    }
  }
  return out;
}

/** R16F yükseklik (m; deniz 0). Yarım kesinlik 4000 m'de ~2 m: 500 m eşyükselti için yeterli. */
function heightTexture(dem) {
  const { w, h, heights } = dem;
  const data = new Uint16Array(w * h);
  for (let k = 0; k < w * h; k++) data[k] = THREE.DataUtils.toHalfFloat(Number.isNaN(heights[k]) ? 0 : heights[k]);
  const t = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.HalfFloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}

/** Kaliforniya poligonu (Natural Earth 50m) dolgu maskesi; satır 0 kuzey. */
function maskTexture(sinir, kutu, cw) {
  const [W, S, E, N] = kutu;
  const t = new THREE.CanvasTexture(polyCanvas(sinir, kutu, cw, Math.round((cw * (N - S)) / (E - W))));
  t.flipY = false;
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = THREE.LinearFilter; // mipmap yok: kenar çizgisi fwidth ile çiziliyor
  t.generateMipmaps = false;
  return t;
}

function polyCanvas(sinir, [W, S, E, N], cw, ch) {
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, cw, ch);
  g.fillStyle = '#fff';
  g.beginPath();
  for (const ring of sinir.halkalar) {
    ring.forEach(([lon, lat], i) => {
      const x = ((lon - W) / (E - W)) * cw, y = ((N - lat) / (N - S)) * ch;
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    });
    g.closePath();
  }
  g.fill();
  return c;
}

const VERT = /* glsl */ `
varying vec2 vUv;
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
uniform sampler2D uHc, uIc, uHb, uIb, uMask;
uniform vec4 uBoxB;
uniform vec2 uLat;
uniform float uFlat;
uniform vec3 cLand, cGold, cHigh, cSea, cPaper, cContour, cInk;
varying vec2 vUv;
#include <fog_pars_fragment>

// 0,5 eşiğindeki kenarın ekran pikseli cinsinden çizgisi
float edgeLine(float m, float px) {
  float d = abs(m - 0.5) / max(fwidth(m), 1e-5);
  return 1.0 - smoothstep(px * 0.5 - 0.5, px * 0.5 + 0.5, d);
}
// f'nin tam sayılarında ince çizgi; çizgiler 3 pikselden sıklaşınca söner
float isoLines(float f, float px) {
  float fw = max(fwidth(f), 1e-5);
  float d = abs(fract(f - 0.5) - 0.5) / fw;
  return (1.0 - smoothstep(px * 0.5 - 0.5, px * 0.5 + 0.5, d)) * (1.0 - smoothstep(0.18, 0.4, fw));
}

void main() {
  vec4 ic = texture2D(uIc, vUv);
  float h = texture2D(uHc, vUv).r;
  vec2 ub = (vUv - uBoxB.xy) / uBoxB.zw;
  vec4 ib = texture2D(uIb, ub);
  float hb = texture2D(uHb, ub).r;
  vec2 e2 = min(ub, 1.0 - ub);
  float wb = smoothstep(0.0, 0.06, min(e2.x, e2.y));
  h = mix(h, hb, wb);
  float shade = mix(ic.r, ib.r, wb) / uFlat; // düz zemin = 1
  // ince DEM'de bazı körfez suları (düzleştirilmiş su yüzeyi) NoData değil: kaba DEM'in denizi esas
  float land = mix(ic.g, ib.g, wb);

  float poly = texture2D(uMask, vUv).r;
  float lat = mix(uLat.x, uLat.y, vUv.y);
  // kıyı şeridi: 50m poligonu kıyıyı kaba izler; Oregon (42°) ile Meksika (32,54°) arasındaki kıyı karası Kaliforniya sayılır
  float coastal = smoothstep(0.02, 0.15, ic.b);
  float inCA = max(poly, coastal * step(32.54, lat) * step(lat, 42.0));

  // Hipsometrik kâğıt tonu: ova → kuru ot altını (tepeler) → yüksek kaya grisi
  float t1 = smoothstep(150.0, 1300.0, h);
  float t2 = smoothstep(1500.0, 3400.0, h);
  vec3 col = mix(mix(cLand, mix(cLand, cGold, 0.55), t1), cHigh, t2);
  col *= clamp(0.5 + 0.5 * shade, 0.0, 1.22);

  // eşyükselti: 500 m'de bir, 2000 m'lik ana çizgi biraz kalın
  float iso = max(isoLines(h / 500.0, 1.0) * 0.55, isoLines(h / 2000.0, 1.6) * 0.8);
  col = mix(col, cContour, iso * smoothstep(40.0, 120.0, h) * mix(0.45, 1.0, inCA));

  // Kaliforniya dışı: soluk, desatüre
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, mix(vec3(lum), cPaper, 0.55), (1.0 - inCA) * 0.85);

  // kara / deniz, kıyı mürekkebi, eyalet sınırı (kıyı boyunca çizilmez)
  col = mix(cSea, col, smoothstep(0.4, 0.6, land));
  col = mix(col, cInk, edgeLine(land, 1.0) * 0.45);
  col = mix(col, cInk, edgeLine(poly, 1.5) * (1.0 - coastal) * smoothstep(0.3, 0.7, land) * 0.85);

  // pafta kenarı kâğıda karışır: deniz ve komşu kara (Nevada, Oregon, Meksika) kutu kenarına doğru ~%14'te
  // kâğıda gider; Kaliforniya karası solmaz (kutu kuzeyde ve güneyde sınıra ~10 km). Köşeler yuvarlak (eksen çarpımı).
  // Körfez kenarlardan uzak (u ≈ 0,2, v ≈ 0,43): yakın kadrajlarda görünmez.
  vec2 eu = min(vUv, 1.0 - vUv);
  vec2 ef = smoothstep(vec2(0.0), vec2(0.14), eu);
  float keep = inCA * smoothstep(0.4, 0.6, land);
  col = mix(cPaper, col, mix(ef.x * ef.y, 1.0, keep));

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
