// Barajlar: dikey iğneler (boy ∝ DSOD/NID yüksekliği) + halka işaretleri (CESMD kaydı olanlar, Briones, üzerine gelme, seçim).
// İşaretler ekranda sabit boyda: iğne geometrisi "CSS pikseli" biriminde, uMark (km/piksel) ile ölçeklenir;
// halkalar sabit piksel boylu nokta (gl_PointSize).
import * as THREE from 'three';

export const BRIONES_ID = 'CA00172';
const SPIKE_R = 1.0;                         // px
const spikeH = (m) => 3 + (m || 0) * 0.075;  // px: 234,7 m (Oroville) → ~21 px
const LIFT = 0.15;                           // km, halkayı yüzeyden ayır

export function buildDams({ barajlar, toXZ, heightAt, palette }) {
  const F = barajlar.alanlar;
  const col = (k) => F.indexOf(k);
  const [iId, iLat, iLon, iH, iC] = ['id', 'lat', 'lon', 'yukseklik_m', 'cesmd_kayit'].map(col);

  const dams = barajlar.satirlar.map((r) => {
    const [x, z] = toXZ(r[iLat], r[iLon]);
    return { id: r[iId], row: r, cesmd: (r[iC] || 0) > 0, hpx: spikeH(r[iH]), pos: new THREE.Vector3(x, heightAt(r[iLat], r[iLon]), z) };
  });
  const byId = new Map(dams.map((d) => [d.id, d]));
  const briones = byId.get(BRIONES_ID);

  // ── iğneler: iki InstancedMesh (genel ve CESMD), tek geometri ──
  const uMark = { value: 1 }, uMarkY = { value: 1 }; // uMarkY = uMark / düşey ölçek (kök grubun scale.y'si)
  const geo = new THREE.ConeGeometry(1, 1, 6, 1, true);
  geo.translate(0, 0.5, 0);
  const makeMat = () => {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
    m.onBeforeCompile = (s) => {
      s.uniforms.uMark = uMark;
      s.uniforms.uMarkY = uMarkY;
      s.vertexShader = 'uniform float uMark, uMarkY;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position * vec3(uMark, uMarkY, uMark);');
    };
    return m;
  };
  const groups = [dams.filter((d) => !d.cesmd), dams.filter((d) => d.cesmd)].map((list, gi) => {
    const mesh = new THREE.InstancedMesh(geo, makeMat(), list.length);
    mesh.name = gi ? 'barajlar-cesmd' : 'barajlar';
    mesh.frustumCulled = false; // örnekler tüm haritaya yayılı, ölçek shader'da
    list.forEach((d, i) => { d.mesh = mesh; d.index = i; });
    return { mesh, list };
  });
  const [general, cesmd] = groups;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  const colors = { general: palette.accent2, cesmd: palette.accent, selected: palette.ink };
  function writeInstance(d, k = 1, color) {
    m4.compose(d.pos, q, sc.set(SPIKE_R * k, d.hpx * k, SPIKE_R * k));
    d.mesh.setMatrixAt(d.index, m4);
    d.mesh.setColorAt(d.index, color || (d.cesmd ? colors.cesmd : colors.general));
    d.mesh.instanceMatrix.needsUpdate = true;
    d.mesh.instanceColor.needsUpdate = true;
  }
  dams.forEach((d) => writeInstance(d));

  // ── halkalar: tek Points; sıra: CESMD (41) | Briones | Briones nabzı | üzerine gelme | seçim ──
  const ringList = cesmd.list;
  const n = ringList.length + 4;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3), SZ = new Float32Array(n), WD = new Float32Array(n), AL = new Float32Array(n);
  const setRing = (k, d, color, size, width, alpha) => {
    if (d) { P[k * 3] = d.pos.x; P[k * 3 + 1] = d.pos.y + LIFT; P[k * 3 + 2] = d.pos.z; }
    color.toArray(C, k * 3);
    SZ[k] = size; WD[k] = width; AL[k] = alpha;
  };
  ringList.forEach((d, k) => setRing(k, d, palette.ink, 11, 1.2, 1));
  const K_BRI = ringList.length, K_PULSE = K_BRI + 1, K_HOVER = K_BRI + 2, K_SEL = K_BRI + 3;
  setRing(K_BRI, briones, palette.accent, 19, 2, 1);
  setRing(K_PULSE, briones, palette.accent, 19, 1.2, 0);
  setRing(K_HOVER, null, palette.ink, 17, 1.4, 0);
  setRing(K_SEL, null, palette.ink, 22, 2.2, 0);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(P, 3));
  pg.setAttribute('aColor', new THREE.BufferAttribute(C, 3));
  pg.setAttribute('aSize', new THREE.BufferAttribute(SZ, 1));
  pg.setAttribute('aWidth', new THREE.BufferAttribute(WD, 1));
  pg.setAttribute('aAlpha', new THREE.BufferAttribute(AL, 1));
  const uDpr = { value: 1 };
  const ringMat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
    vertexShader: RING_VERT,
    fragmentShader: RING_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false, // nokta tek derinlikte: eğik bakışta halkanın alt yarısı önündeki yamaca gömülüyordu
    fog: true,
  });
  ringMat.uniforms.uDpr = uDpr;
  const rings = new THREE.Points(pg, ringMat);
  rings.name = 'halkalar';
  rings.frustumCulled = false;
  rings.renderOrder = 2;

  const group = new THREE.Group();
  group.name = 'interactives';
  group.add(general.mesh, cesmd.mesh, rings);

  // ── durum ──
  const layers = { barajlar: true, cesmd: true };
  let hoverId = null, selId = null;
  const visible = (d) => (d.cesmd ? layers.barajlar || layers.cesmd : layers.barajlar);
  const attr = (name) => pg.getAttribute(name);

  function setLayers(l) {
    Object.assign(layers, l);
    general.mesh.visible = layers.barajlar;
    cesmd.mesh.visible = layers.barajlar || layers.cesmd;
    ringList.forEach((d, k) => { AL[k] = layers.cesmd ? 1 : 0; });
    AL[K_BRI] = cesmd.mesh.visible ? 1 : 0;
    // katman kapanınca üzerindeki seçim/üzerine gelme halkası da gizlenir
    if (hoverId && !visible(byId.get(hoverId))) setHover(null);
    if (selId && !visible(byId.get(selId))) AL[K_SEL] = 0;
    else if (selId) AL[K_SEL] = 1;
    attr('aAlpha').needsUpdate = true;
  }

  function placeRing(k, d) {
    if (d) { P[k * 3] = d.pos.x; P[k * 3 + 1] = d.pos.y + LIFT; P[k * 3 + 2] = d.pos.z; }
    AL[k] = d && visible(d) ? 1 : 0;
    attr('position').needsUpdate = true;
    attr('aAlpha').needsUpdate = true;
  }
  function setHover(id) {
    if (id === hoverId) return;
    hoverId = id;
    placeRing(K_HOVER, id && id !== selId ? byId.get(id) : null);
  }
  function select(id) {
    const d = id ? byId.get(id) : null;
    if (selId) writeInstance(byId.get(selId));
    selId = d ? id : null;
    if (d) writeInstance(d, 1.35, colors.selected);
    placeRing(K_SEL, d);
    if (hoverId === selId) placeRing(K_HOVER, null);
  }

  /** Ortam nabzı (yalnız Briones): t saniye; reduced iken kapalı. */
  function pulse(t, on) {
    const f = on ? (t / 2.6) % 1 : 0;
    SZ[K_PULSE] = 19 + 26 * f;
    AL[K_PULSE] = on && AL[K_BRI] > 0 ? 0.55 * (1 - f) * (1 - f) : 0;
    attr('aSize').needsUpdate = true;
    attr('aAlpha').needsUpdate = true;
  }

  /** Ekran uzayında en yakın görünür baraj: iğnenin taban–uç doğru parçasına uzaklık (CSS px). */
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  function pick(ndcX, ndcY, camera, w, h, radiusPx, ky) {
    let best = null, bestD = radiusPx;
    const px = ((ndcX + 1) / 2) * w, py = ((1 - ndcY) / 2) * h;
    for (const d of dams) {
      if (!visible(d)) continue;
      a.copy(d.pos); a.y *= ky; a.project(camera);
      if (a.z > 1 || a.z < -1) continue;
      b.copy(d.pos); b.y = b.y * ky + d.hpx * uMark.value; b.project(camera);
      const ax = ((a.x + 1) / 2) * w, ay = ((1 - a.y) / 2) * h;
      const bx = ((b.x + 1) / 2) * w, by = ((1 - b.y) / 2) * h;
      const dist = segDist(px, py, ax, ay, bx, by);
      if (dist < bestD) { bestD = dist; best = d; }
    }
    if (!best) return null;
    return { kind: 'baraj', id: best.id, data: Object.fromEntries(F.map((k, i) => [k, best.row[i]])) };
  }

  return {
    group, briones, byId, uMark, uMarkY, uDpr,
    setLayers, setHover, select, pick, pulse,
    dispose() { geo.dispose(); groups.forEach((g) => { g.mesh.material.dispose(); g.mesh.dispose(); }); pg.dispose(); ringMat.dispose(); },
  };
}

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const L = dx * dx + dy * dy;
  const t = L > 0 ? Math.min(Math.max(((px - ax) * dx + (py - ay) * dy) / L, 0), 1) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

const RING_VERT = /* glsl */ `
attribute vec3 aColor;
attribute float aSize, aWidth, aAlpha;
uniform float uDpr;
varying vec3 vColor;
varying float vAlpha, vSize, vWidth;
#include <fog_pars_vertex>
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vSize = aSize * uDpr;
  vWidth = aWidth * uDpr;
  gl_PointSize = aAlpha > 0.0 ? vSize : 0.0;
  vColor = aColor;
  vAlpha = aAlpha;
  #include <fog_vertex>
}`;

const RING_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha, vSize, vWidth;
#include <fog_pars_fragment>
void main() {
  float d = length(gl_PointCoord - 0.5) * vSize;          // merkezden fiziksel piksel
  float r = vSize * 0.5 - 1.0 - vWidth * 0.5;              // halka orta yarıçapı
  float a = clamp(vWidth * 0.5 + 0.5 - abs(d - r), 0.0, 1.0) * vAlpha;
  if (a <= 0.0) discard;
  gl_FragColor = vec4(vColor, a);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
