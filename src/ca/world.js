// Bölüm 0 'kaliforniya' (p 0 → SWITCH): pafta kâğıdı kabartma haritası, 1536 baraj, GEM faylar.
// p 0–0,35 genel bakış (etkileşimli), 0,35–0,58 Körfez Bölgesi'ne yaklaşma, 0,58–0,8 Briones'e dalış ve pus.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { projection, BRIONES_ORIGIN } from '../geo.js';
import { SWITCH, smoothstep, lerp } from '../chapters.js';
import { buildTerrain } from './terrain.js';
import { buildDams } from './dams.js';

const D2R = Math.PI / 180;
const FAULT_LIFT = 0.35; // km

// Kamera uç noktaları: hedef (enlem, boylam), açı (az: bakış yönü, kuzeyden saat yönünde; el: ufuktan yükseklik), fov.
// Genel bakışın uzaklığı ve hedefi kadraja sığdırılarak hesaplanır; diğerleri R (gösterilecek yarıçap, km) ile.
const KEYS = {
  desktop: [
    { p: 0, fit: true, az: 12, el: 56, fov: 30 },
    { p: 0.35, fit: true, az: 14, el: 54, fov: 30, zoom: 0.97 },
    { p: 0.58, lat: 37.84, lon: -122.27, R: 52, az: 52, el: 38, fov: 30 },
    { p: SWITCH, lat: BRIONES_ORIGIN.lat, lon: BRIONES_ORIGIN.lon, R: 3.5, az: 66, el: 26, fov: 24 },
  ],
  mobile: [
    { p: 0, fit: true, az: 6, el: 58, fov: 34 },
    { p: 0.35, fit: true, az: 8, el: 56, fov: 34, zoom: 0.97 },
    { p: 0.58, lat: 37.84, lon: -122.27, R: 34, az: 40, el: 40, fov: 34 },
    { p: SWITCH, lat: BRIONES_ORIGIN.lat, lon: BRIONES_ORIGIN.lon, R: 3.5, az: 60, el: 28, fov: 26 },
  ],
};

/** Metin kartının kapladığı alan dışında konunun sığacağı NDC yarı genişlikleri (main kamerayı serbest alana kaydırır). */
// main.frameCamera ile aynı varsayım: üst çubuk ~52 px; masaüstünde kart solda (~27rem + boşluk), cetvel sağda (13rem).
function freeArea(w, h, mobile) {
  const bar = 52 / h;
  if (mobile) return { ax: 0.9, ay: 0.9 * Math.max(0.52 - bar, 0.3) }; // kart altta ~%48
  const f = Math.min(Math.max(1 - 700 / w, 0.4), 1);
  return { ax: 0.92 * f, ay: 0.88 * (1 - bar) };
}

export async function createWorld(ctx) {
  const { palette, data, quality, onProgress = () => {} } = ctx;
  const mobile = !!quality?.mobile;
  const { arazi, barajlar, faylar, sinir } = data;
  onProgress(0.05);

  // Kutunun ortası projeksiyon merkezi; birim km
  const [W, S, E, N] = arazi.ca.kutu;
  const proj = projection((S + N) / 2, (W + E) / 2);
  const toXZ = (lat, lon) => [proj.x(lon) / 1000, proj.z(lat) / 1000];

  const scene = new THREE.Scene();
  scene.background = palette.paper;
  scene.fog = new THREE.Fog(palette.paper, 1e4, 2e4);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 1e5);

  const terrain = await buildTerrain({ arazi, sinir, proj, palette, mobile, focus: BRIONES_ORIGIN });
  onProgress(0.7);
  // Kök grup: düşey abartma yakınlaştıkça azalır (scale.y), genel bakışta 10×, Briones'te ~3×
  const root = new THREE.Group();
  root.name = 'world';
  scene.add(root);
  root.add(terrain.group);

  const dams = buildDams({ barajlar, toXZ, heightAt: terrain.heightAt, palette });
  root.add(dams.group);

  // ── faylar: tek LineSegments2, yüzeye oturtulmuş (masaüstünde ≤ ~3,5 km, mobilde ≤ ~6 km parçalar) ──
  const seg = [], segCol = [];
  const outside = palette.signal.clone().lerp(palette.paper, 0.6); // Kaliforniya dışı faylar soluk
  for (const f of faylar.faylar) {
    for (let i = 1; i < f.c.length; i++) {
      const [lo0, la0] = f.c[i - 1], [lo1, la1] = f.c[i];
      const n = Math.max(1, Math.ceil(Math.hypot(lo1 - lo0, la1 - la0) / (mobile ? 0.06 : 0.035)));
      const mlo = (lo0 + lo1) / 2, mla = (la0 + la1) / 2;
      // dışarıdakiler arazi gibi kutu kenarına doğru kâğıda karışır (terrain.js ile aynı %14)
      const ef = smoothstep(0, 0.14, Math.min(mlo - W, E - mlo) / (E - W)) * smoothstep(0, 0.14, Math.min(mla - S, N - mla) / (N - S));
      const c = inside(sinir.halkalar, mlo, mla) ? palette.signal : palette.paper.clone().lerp(outside, ef);
      for (let k = 0; k < n; k++) {
        for (const t of [k / n, (k + 1) / n]) {
          const lat = la0 + (la1 - la0) * t, lon = lo0 + (lo1 - lo0) * t;
          const [x, z] = toXZ(lat, lon);
          seg.push(x, terrain.heightAt(lat, lon) + FAULT_LIFT, z);
          segCol.push(c.r, c.g, c.b);
        }
      }
    }
  }
  const faultGeo = new LineSegmentsGeometry().setPositions(seg).setColors(segCol);
  const faultMat = new LineMaterial({ vertexColors: true, linewidth: mobile ? 1 : 1.1, transparent: true, opacity: 0.75, fog: true });
  const faults = new LineSegments2(faultGeo, faultMat);
  faults.name = 'faylar';
  faults.renderOrder = 1;
  root.add(faults);

  // ── etiketler ──
  await loadFonts();
  const css = getComputedStyle(document.documentElement);
  const font = { display: css.getPropertyValue('--font-display').trim(), body: css.getPropertyValue('--font-body').trim() };
  const labelAt = (lat, lon, lift = 0) => { const [x, z] = toXZ(lat, lon); return new THREE.Vector3(x, terrain.heightAt(lat, lon) + lift, z); };
  const labels = [
    { text: { tr: 'Pasifik Okyanusu', en: 'Pacific Ocean' }, style: 'water', px: 15, pos: labelAt(35.2, -123.1), show: [-1, 0, 0.34, 0.46] },
    { text: { tr: 'NEVADA', en: 'NEVADA' }, style: 'region', px: 14, pos: labelAt(38.7, -116.9, 2), show: [-1, 0, 0.34, 0.46] },
    { text: { tr: 'San Francisco Körfezi', en: 'San Francisco Bay' }, style: 'water', px: 14, pos: labelAt(37.66, -122.27), show: [0.4, 0.5, 0.64, 0.72] },
    { text: { tr: 'Briones', en: 'Briones' }, style: 'mark', px: 13, pos: dams.briones.pos.clone(), show: [-1, 0, 2, 3], center: [-0.14, -0.15] },
  ].map((l) => {
    const mat = new THREE.SpriteMaterial({ sizeAttenuation: false, transparent: true, depthTest: false, depthWrite: false, fog: true });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(l.pos);
    sprite.center.set(...(l.center || [0.5, 0.5]));
    sprite.renderOrder = 10;
    scene.add(sprite);
    return { ...l, sprite, mat, aspect: 1, y: l.pos.y };
  });
  let lang = 'tr';
  function drawLabels() {
    for (const l of labels) {
      l.mat.map?.dispose();
      const { canvas, aspect } = labelCanvas(l.text[lang], l.style, font, palette);
      l.mat.map = new THREE.CanvasTexture(canvas);
      l.mat.map.colorSpace = THREE.SRGBColorSpace;
      l.mat.needsUpdate = true;
      l.aspect = aspect;
    }
  }
  drawLabels();
  onProgress(1);

  // ── kamera ──
  const fitCam = new THREE.PerspectiveCamera();
  const fitPts = sinir.halkalar[0].flatMap(([lon, lat]) => {
    const [x, z] = toXZ(lat, lon);
    return [new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 22, z)]; // 22 km: abartılı Sierra tepeleri için pay
  });
  let layoutKey = '', resolved = null;

  function resolveKeys(w, h, isMobile) {
    const key = `${w}x${h}${isMobile}`;
    if (key === layoutKey) return resolved;
    layoutKey = key;
    const aspect = w / h;
    const { ax, ay } = freeArea(w, h, isMobile);
    resolved = KEYS[isMobile ? 'mobile' : 'desktop'].map((k) => {
      if (k.fit) {
        const f = fit(k, aspect, ax, ay);
        return { ...k, target: f.target, dist: f.dist * (k.zoom || 1) };
      }
      const [x, z] = toXZ(k.lat, k.lon);
      const tanY = Math.tan((k.fov / 2) * D2R);
      return { ...k, target: new THREE.Vector3(x, terrain.heightAt(k.lat, k.lon), z), dist: k.R / (tanY * Math.min(aspect * ax, ay)) };
    });
    return resolved;
  }

  /** Genel bakış: Kaliforniya poligonu serbest alana sığana kadar uzaklık ve hedef ayarı. */
  function fit(k, aspect, ax, ay) {
    fitCam.fov = k.fov; fitCam.aspect = aspect; fitCam.near = 1; fitCam.far = 1e5;
    fitCam.updateProjectionMatrix();
    const target = new THREE.Vector3(0, 0, 0);
    let dist = 2000;
    const v = new THREE.Vector3(), right = new THREE.Vector3(), fwd = new THREE.Vector3();
    const tanY = Math.tan((k.fov / 2) * D2R);
    for (let it = 0; it < 12; it++) {
      place(fitCam, target, dist, k.az, k.el);
      fitCam.updateMatrixWorld();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const pt of fitPts) {
        v.copy(pt).project(fitCam);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      right.set(Math.cos(k.az * D2R), 0, Math.sin(k.az * D2R)); // ekran sağı (zemin düzleminde)
      fwd.set(Math.sin(k.az * D2R), 0, -Math.cos(k.az * D2R));  // bakış yönü (zemin düzleminde)
      target.addScaledVector(right, cx * dist * tanY * aspect);
      target.addScaledVector(fwd, (cy * dist * tanY) / Math.sin(k.el * D2R));
      dist *= Math.max((x1 - x0) / 2 / ax, (y1 - y0) / 2 / ay);
    }
    return { target, dist };
  }

  // Kamera durumu ve imleç paralaksı (sınırlı, sönümlü; reduced iken yok)
  const rig = { target: new THREE.Vector3(), dist: 1, az: 0, el: 45, fov: 30 };
  const par = { x: 0, y: 0 };
  // Serbest gezinme (main.js state.roam): hedef kaydırması km, harita kutusunun içinde kalır
  const roamPan = new THREE.Vector3();
  const corners = [toXZ(S, W), toXZ(S, E), toXZ(N, W), toXZ(N, E)];
  const xMin = Math.min(...corners.map((c) => c[0])), xMax = Math.max(...corners.map((c) => c[0]));
  const zMin = Math.min(...corners.map((c) => c[1])), zMax = Math.max(...corners.map((c) => c[1]));
  const ROAM_MIN_KM = 90; // abartılı Sierra (10×) kameraya girmesin
  let lastW = 1, lastH = 1, lastMobile = mobile, fogAmt = 0, curKy = 1, introT = null;

  function rigAt(p, keys) {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1].p) i++;
    const a = keys[i], b = keys[i + 1];
    const t = smoothstep(a.p, b.p, p);
    rig.dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), t)); // logaritmik: sabit algılanan yakınlaşma hızı
    // hedef uzaklıkla doğrusal: varış noktası ekranda kenara kaçmadan merkeze süzülür
    const wt = Math.abs(a.dist - b.dist) > 1e-6 ? (a.dist - rig.dist) / (a.dist - b.dist) : t;
    rig.target.lerpVectors(a.target, b.target, wt);
    rig.az = lerp(a.az, b.az, t);
    rig.el = lerp(a.el, b.el, t);
    rig.fov = lerp(a.fov, b.fov, t);
    return rig;
  }

  function update(state) {
    const p = Math.min(Math.max(state.reduced ? state.exact : state.p, 0), SWITCH);
    lastW = state.w; lastH = state.h; lastMobile = state.mobile;
    const keys = resolveKeys(state.w, state.h, state.mobile);
    rigAt(p, keys);
    // Açılış: harita uzaktan süzülerek yerine oturur
    introT ??= state.t;
    const intro = state.reduced ? 0 : (1 - Math.min(1, (state.t - introT) / 2.8)) ** 3;
    rig.dist *= 1 + 0.28 * intro;
    rig.az -= 7 * intro;
    const o = state.orbit ?? { az: 0, el: 0 }; // fareyle sürükleme (main.js)
    const dt = Math.min(state.dt || 0, 1 / 30);
    const R = state.roam;
    if (R) {
      rig.dist = Math.max(rig.dist * Math.exp(-R.zoom), Math.min(rig.dist, ROAM_MIN_KM));
      if (R.reset) { roamPan.set(0, 0, 0); R.reset = false; }
      if (R.on) {
        // Sürükleme px → zemin km: ekran sağı ve bakış yönü boyunca (eğik bakışta ileri-geri 1/sin(el) uzar)
        const kmPx = (2 * rig.dist * Math.tan((rig.fov / 2) * D2R)) / state.h;
        const a = (rig.az + o.az) * D2R, se = Math.sin(Math.max(rig.el + o.el, 5) * D2R);
        roamPan.x += (-Math.cos(a) * R.pan[0] + (Math.sin(a) * R.pan[1]) / se) * kmPx;
        roamPan.z += (-Math.sin(a) * R.pan[0] - (Math.cos(a) * R.pan[1]) / se) * kmPx;
        R.pan[0] = R.pan[1] = 0;
      } else roamPan.multiplyScalar(state.reduced ? 0 : Math.exp(-3 * dt));
      roamPan.x = Math.min(xMax, Math.max(xMin, rig.target.x + roamPan.x)) - rig.target.x;
      roamPan.z = Math.min(zMax, Math.max(zMin, rig.target.z + roamPan.z)) - rig.target.z;
      rig.target.add(roamPan);
    }
    const ky = 1 - 0.6 * smoothstep(0.35, 0.58, p) - 0.1 * smoothstep(0.58, SWITCH, p);
    root.scale.y = ky;
    curKy = ky;
    rig.target.y *= ky;

    const k = state.reduced || R?.on ? 0 : 1 - smoothstep(0.2, 0.36, p);
    const tx = state.pointer?.inside ? state.pointer.x : 0, ty = state.pointer?.inside ? state.pointer.y : 0;
    const damp = 1 - Math.exp(-3 * dt);
    par.x += (tx - par.x) * damp; par.y += (ty - par.y) * damp;
    place(camera, rig.target, rig.dist, rig.az + par.x * 2.5 * k + o.az, Math.min(89, Math.max(5, rig.el + par.y * 1.5 * k + o.el)));
    camera.fov = rig.fov;
    camera.near = rig.dist * 0.02;
    camera.far = rig.dist * 30;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    // pus: 0,72'den sonra koyulaşır, SWITCH'te ekran tamamen kâğıt; boş ekran kısa kalsın
    // T = hedef uzaklığındaki pus oranı; son %2'de T ≫ 1 olur ve ön plan da kâğıda gömülür
    fogAmt = smoothstep(0.72, SWITCH, p);
    const d = rig.dist;
    if (p >= SWITCH - 1e-4) { scene.fog.near = 0; scene.fog.far = 1e-6; }
    else {
      const T = Math.pow(fogAmt, 1.6) * (1 + 30 * smoothstep(0.78, SWITCH, p) ** 2);
      scene.fog.near = d * (1 - fogAmt);
      const far = T > 1e-6 ? scene.fog.near + (d * fogAmt) / T : Infinity;
      scene.fog.far = Math.max(scene.fog.near + 1e-3, Math.min(d * 3.2, far));
    }

    // işaretler sabit ekran boyunda: hedefteki km / CSS piksel
    const kmPerPx = (2 * d * Math.tan((rig.fov / 2) * D2R)) / state.h;
    dams.uMark.value = kmPerPx * (state.mobile ? 0.85 : 1);
    dams.uMarkY.value = dams.uMark.value / ky;
    dams.uDpr.value = ctx.renderer.getPixelRatio();
    dams.pulse(state.t || 0, !state.reduced);
    dams.setHover(state.hover?.kind === 'baraj' ? state.hover.id : typeof state.hover === 'string' ? state.hover : null);
    faultMat.resolution.set(state.w, state.h);

    const p11 = 1 / Math.tan((rig.fov / 2) * D2R);
    for (const l of labels) {
      const [a0, a1, b0, b1] = l.show;
      l.mat.opacity = Math.min(smoothstep(a0, a1, p), 1 - smoothstep(b0, b1, p));
      l.sprite.visible = l.mat.opacity > 0.01 && (l.style !== 'mark' || dams.group.children[1].visible);
      const sy = (2 * l.px * 1.6) / (p11 * state.h); // canvas yüksekliği yazı boyunun 1,6 katı
      l.sprite.scale.set(sy * l.aspect, sy, 1);
      l.sprite.position.y = l.y * ky;
    }
    if (state.lang && state.lang !== lang) setLang(state.lang);
  }

  function setLang(next) {
    if (next === lang) return;
    lang = next;
    drawLabels();
  }

  /** pointerType: 'touch' ise 32 px, fareyle 22 px yarıçap (verilmezse mobil düzene göre). */
  function pick(ndcX, ndcY, pointerType) {
    if (fogAmt > 0.4) return null;
    const touch = pointerType ? pointerType !== 'mouse' : lastMobile;
    return dams.pick(ndcX, ndcY, camera, lastW, lastH, touch ? 32 : 22, curKy);
  }

  function setLayers(l) {
    if ('faylar' in l) faults.visible = !!l.faylar;
    dams.setLayers(l);
  }

  function dispose() {
    terrain.group.traverse((o) => o.geometry?.dispose());
    terrain.group.children[0].material.dispose();
    terrain.textures.forEach((t) => t.dispose());
    dams.dispose();
    faultGeo.dispose(); faultMat.dispose();
    labels.forEach((l) => { l.mat.map?.dispose(); l.mat.dispose(); });
  }

  return {
    scene, camera, update, pick, setLayers, setLang, dispose,
    select: dams.select,
    /** Test/hata ayıklama: araziye ait üçgen sayısı. */
    stats: { terrainTriangles: terrain.triangles },
  };
}

/** Kamerayı hedefin çevresine yerleştirir: az bakış yönü (kuzeyden saat yönünde), el ufuktan açı. */
function place(cam, target, dist, az, el) {
  const a = az * D2R, e = el * D2R;
  cam.position.set(
    target.x - dist * Math.cos(e) * Math.sin(a),
    target.y + dist * Math.sin(e),
    target.z + dist * Math.cos(e) * Math.cos(a),
  );
  cam.up.set(0, 1, 0);
  cam.lookAt(target);
}

/** Çift-tek kuralıyla nokta poligonda mı (tüm halkalar). */
function inside(rings, x, y) {
  let c = false;
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
  }
  return c;
}

async function loadFonts() {
  if (!document.fonts?.load) return;
  const css = getComputedStyle(document.documentElement);
  const d = css.getPropertyValue('--font-display').trim(), b = css.getPropertyValue('--font-body').trim();
  await Promise.all([
    document.fonts.load(`700 24px ${d}`),
    document.fonts.load(`400 24px ${b}`),
    document.fonts.load(`italic 400 24px ${b}`),
  ]).catch(() => {});
}

/** Kartografik etiket: su adları italik serif, bölge adları aralıklı küçük büyük harf, işaret adı kalın. Kâğıt renkli hale ile. */
function labelCanvas(text, style, font, palette) {
  const S = 2, base = 24; // 2× çözünürlük; ölçek update'te piksele göre
  const fonts = {
    water: `italic 400 ${base}px ${font.body}`,
    region: `400 ${base}px ${font.body}`, // gerçek küçük büyük harf (c2sc), aşağıda
    mark: `700 ${base}px ${font.display}`,
  };
  const colors = { water: palette.accent, region: palette.muted, mark: palette.ink };
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = fonts[style];
  const spacing = style === 'region' ? 0.16 * base : 0;
  const sc = () => { if (style === 'region' && 'fontVariantCaps' in g) g.fontVariantCaps = 'all-small-caps'; };
  sc();
  if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
  const tw = g.measureText(text).width + 12;
  const H = base * 1.6;
  c.width = Math.ceil(tw * S); c.height = Math.ceil(H * S);
  g.scale(S, S);
  g.font = fonts[style];
  sc();
  if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.strokeStyle = `#${palette.paper.getHexString(THREE.SRGBColorSpace)}`;
  g.lineWidth = 5;
  g.strokeText(text, 6, H / 2);
  g.fillStyle = `#${colors[style].getHexString(THREE.SRGBColorSpace)}`;
  g.fillText(text, 6, H / 2);
  return { canvas: c, aspect: c.width / c.height };
}
