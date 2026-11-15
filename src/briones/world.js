// Briones dünyası (bölüm 1–8). Birim metre, merkez BRIONES_ORIGIN, x doğu, y yukarı, z güney.
import * as THREE from 'three';
import { BRIONES_ORIGIN, projection, loadDem } from '../geo.js';
import { smoothstep, lerp } from '../chapters.js';
import { createLabels, fade } from './labels.js';
import { buildLocal, buildRegion } from './terrain.js';
import { sectionFrame, setCut, createCap, createZones, createStrata } from './kesit.js';
import { createLines, createSensors, createBorings, createUsc, createQuakes, createSway, setOpacity } from './markers.js';

const deg = Math.PI / 180;
const ss = smoothstep;
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

export async function createWorld(ctx) {
  const { renderer, palette, data, quality } = ctx;
  const mobile = !!quality?.mobile;
  const progress = (f) => ctx.onProgress?.(f);
  const proj = projection(BRIONES_ORIGIN.lat, BRIONES_ORIGIN.lon);
  const { arazi, briones } = data;

  // ── Yükleme ──
  let done = 0;
  const step = (w) => (v) => { done += w; progress(Math.min(done, 0.95)); return v; };
  const texUrl = `${import.meta.env.BASE_URL}${arazi.goruntu_briones.dosya}`;
  const [dem, region, texture] = await Promise.all([
    loadDem(arazi.briones).then(step(0.3)),
    loadDem(arazi.bolge).then(step(0.15)),
    new THREE.TextureLoader().loadAsync(texUrl).then(step(0.4)),
  ]);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // ── Sahne ──
  const scene = new THREE.Scene();
  scene.background = palette.paper.clone();
  scene.fog = new THREE.Fog(palette.paper.clone(), 0, 1);
  const camera = new THREE.PerspectiveCamera(34, 1, 2, 400000);

  const hemi = new THREE.HemisphereLight(palette.keyLight, palette.paper3, 1.9);
  const key = new THREE.DirectionalLight(palette.keyLight, 1.5);
  key.position.set(-0.55, 0.75, 0.35).multiplyScalar(1000); // güneybatıdan, ~48° yükseklik
  scene.add(hemi, key);

  const cut = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1e6);
  const clip = [cut];
  const local = buildLocal(dem, proj, mobile ? 256 : 512, texture, palette, clip);
  scene.add(local.mesh, local.skirt, local.water.mesh);
  const regionMesh = buildRegion(region, proj, mobile ? 128 : 192, local.bounds, palette);
  scene.add(regionMesh);

  // Kesit çerçevesi: istasyon 15+50 (kesit.js başındaki not)
  const crest = briones.kret_osm.c.map(([lon, lat]) => new THREE.Vector3(proj.x(lon), 0, proj.z(lat)));
  const A0 = pointAlong(crest, 283);
  const az218 = 218 * deg;
  const A = A0.clone().add(new THREE.Vector3(Math.sin(az218), 0, -Math.cos(az218)).multiplyScalar(28));
  const f = sectionFrame(A);
  const cap = createCap(local, f, palette, mobile ? 700 : 1400);
  scene.add(cap.group);
  const zones = createZones(f, palette, local);
  scene.add(zones.group);
  const strata = createStrata(f, palette);
  scene.add(strata.mesh);
  const D_OFF = cap.dMax + 10;

  const labels = createLabels(palette);
  const lines = createLines();
  const deps = { briones, local, proj, palette, labels, lines, f };
  const sensors = createSensors(deps);
  const borings = createBorings(deps);
  const usc = createUsc(deps);
  const quakes = createQuakes({ ...deps, depremler: data.depremler, faylar: data.faylar, region });
  const sway = createSway(deps);
  scene.add(sensors.group, borings.group, usc.group, quakes.group, sway.group);

  // Kret çizgisi (OSM, memba kenarına çizilmiş) ve yer etiketleri
  const crestLine = lines.line(
    crest.map((p) => p.clone().setY(Math.max(local.heightAt(p.x, p.z), 174.5) + 1.2)),
    lines.mat(palette.ink, 1.6, { opacity: 0.85 }),
  );
  const crestLab = labels.label({ tr: 'kret (OSM)', en: 'crest (OSM)' }, { px: 11, anchor: [0, 0.5] });
  crestLab.position.copy(crest[0]).setY(190).add(new THREE.Vector3(10, 0, 0));
  const ch1 = new THREE.Group();
  ch1.add(crestLine, crestLab);
  const placeLab = (text, x, z, dy = 12) => {
    const l = labels.label(text, { px: 12, anchor: [0.5, 0] });
    l.position.set(x, Math.max(local.heightAt(x, z), 174.5) + dy, z);
    ch1.add(l);
    return l;
  };
  const resLab = placeLab({ tr: 'Briones Rezervuarı', en: 'Briones Reservoir' }, -20, -430);
  placeLab({ tr: 'dolusavak', en: 'spillway' }, 16, 320); // Şekil 1'de adlandırılmış; konum uydu görüntüsünden
  scene.add(ch1);

  // Kesit etiketleri (yüzün 3 m önünde)
  const secLabels = new THREE.Group();
  const IKINCIL = new Set(['riprap', 'kaya', 'ozgun', 'memba', 'mansap']);
  const sl = (key, text, opts) => {
    const [u, e, ax, ay] = zones.etiket[key];
    const l = labels.label(text, { px: 12, ...opts, anchor: [ax, ay] });
    l.position.copy(f.world(u, e, 3));
    l.userData.ikincil = IKINCIL.has(key); // telefonda dar ekranda üst üste biner, gizlenir
    secLabels.add(l);
    return l;
  };
  sl('zon1', { tr: 'Zon I', en: 'Zone I' }, { weight: 500 });
  sl('zon1Berm', { tr: 'Zon I', en: 'Zone I' }, { weight: 500 });
  sl('zon2', { tr: 'Zon II', en: 'Zone II' }, { weight: 500 });
  sl('zon3BA', { tr: 'Zon III (B.A. II)', en: 'Zone III (B.A. II)' }, { weight: 500 });
  sl('zon3Alv', { tr: 'Zon III (alüvyon)', en: 'Zone III (alluvium)' }, { weight: 500 });
  sl('filtre', { tr: 'filtre', en: 'filter material' });
  sl('riprap', { tr: 'riprap kaplama', en: 'riprap facing' });
  sl('kret', { tr: 'kret 180 m', en: 'crest 180 m' });
  sl('su176', { tr: 'normal en yüksek\nsu seviyesi 176 m', en: 'normal max.\nwater surface 176 m' }, { color: palette.accent });
  sl('orinda', { tr: 'Orinda formasyonu', en: 'Orinda Formation' });
  sl('kaya', { tr: 'kaya hattı (son sıyırma yüzeyi)', en: 'rock line (final stripping surface)' });
  sl('ozgun', { tr: 'özgün zemin (sıyrılan alüvyon)', en: 'original ground (stripped alluvium)' });
  sl('memba', { tr: '← memba', en: '← upstream' });
  sl('mansap', { tr: 'mansap →', en: 'downstream →' });
  const notLab = sl('not', { tr: 'Şekil 2a\'dan çizildi, yaklaşık · istasyon 15+50', en: 'Drawn from Fig. 2a, approximate · station 15+50' }, { weight: 500 });
  for (let e = 75; e <= 180; e += 15) {
    const l = labels.label(String(e), { px: 10, anchor: [0, 0.5] });
    l.userData.eksen = true;
    l.userData.ikincil = e % 45 !== 30; // telefonda yalnız 75, 120, 165
    l.position.copy(f.world(zones.uR + 9, e, 3));
    secLabels.add(l);
  }
  {
    const l = labels.label({ tr: 'kot (m)', en: 'elev. (m)' }, { px: 10, anchor: [0, 0] });
    l.position.copy(f.world(zones.uR + 2, 186, 3));
    secLabels.add(l);
  }
  scene.add(secLabels);

  const strataLabels = new THREE.Group();
  {
    const l1 = labels.label(
      { tr: 'Orinda formasyonu · şematik, Şekil 3\'e göre\nkillitaşı/siltaşı · kumtaşı · konglomera, antiklinal', en: 'Orinda Formation · schematic, after Fig. 3\nclaystone/siltstone · sandstone · conglomerate, anticline' },
      { px: 12, anchor: [0.5, 1], weight: 500 },
    );
    l1.position.copy(f.world(20, 18, 3));
    strataLabels.add(l1);
  }
  scene.add(strataLabels);

  // ── Kamera uç noktaları: hedef, azimut (hedeften kameraya, kuzeyden saat yönü), yükseklik açısı, konu yarıçapı R ──
  const W = (u, e) => f.world(u, e, 0).toArray();
  const loc2 = sensors.items.find((i) => i.id === 'loc2').pos;
  const nwAz = Math.atan2(f.nw.x, -f.nw.z) / deg;
  const shots = {
    pre: { t: [-40, 150, -150], az: 200, el: 52, R: 1400, fov: 34 },
    1: { t: [-40, 150, -180], az: 205, el: 40, R: 640, fov: 34 },
    2: { t: W(36, 165), az: nwAz, el: 9, R: 235, fov: 28 },
    3: { t: W(30, 110), az: nwAz, el: 13, R: 280, fov: 30 },
    4: { t: [190, 178, 170], az: 232, el: 40, R: 245, fov: 32 },
    5: { t: [-1500, -3000, 3000], az: 196, el: 33, R: 27000, fov: 34, fog: [0.9, 3.6] },
    6: { t: [loc2.x + 20, 176, loc2.z + 20], az: 140, el: 26, R: 170, fov: 32 },
    7: { t: [90, 150, 140], az: 212, el: 44, R: 300, fov: 32 },
    8: { t: [-120, 150, -300], az: 200, el: 34, R: 1650, fov: 36, fog: [1.8, 10] },
  };
  const mshots = {
    2: { R: 370, el: 6 },
    3: { R: 400 },
    1: { R: 760 },
    4: { R: 380 },
    7: { R: 440 },
    5: { R: 24000 },
  };
  const shot = (k, isMobile) => ({ fog: [1.4, 7], ...shots[k], ...(isMobile ? mshots[k] : null) });

  const tmpT = new THREE.Vector3();
  function resolveCamera(P, st) {
    const isM = !!st.mobile;
    let a, b, s;
    if (P < 1) { a = shot('pre', isM); b = shot(1, isM); s = ease(ss(0.8, 1.0, P)); }
    else {
      const i = Math.min(Math.floor(P), 8), t = P - i;
      a = shot(i, isM); b = shot(Math.min(i + 1, 8), isM);
      s = ease(ss(0.55, 1.0, t));
    }
    let daz = ((b.az - a.az + 540) % 360) - 180;
    const o = st.orbit ?? { az: 0, el: 0 }; // fareyle sürükleme (main.js); kamera yerin altına inmez
    const az = (a.az + daz * s + o.az) * deg, el = Math.min(85, Math.max(2, lerp(a.el, b.el, s) + o.el)) * deg;
    const fov = lerp(a.fov, b.fov, s) + (isM ? 8 : 0);
    const R = Math.exp(lerp(Math.log(a.R), Math.log(b.R), s));
    tmpT.fromArray(a.t).lerp(new THREE.Vector3().fromArray(b.t), s);
    // Konu yarıçapını kartın dışındaki serbest alana sığdır
    const aspect = st.w / st.h;
    const fx = isM ? 1 : Math.max(0.42, (st.w - 700) / st.w), fy = isM ? 0.46 : 0.92 * (st.bos ?? 1); // bos: kapanış yazısının üstünde kalan yükseklik payı
    const tv = Math.tan((fov * deg) / 2);
    const half = Math.min(Math.atan(tv * fy), Math.atan(tv * aspect * fx));
    const dist = R / Math.tan(half);
    camera.fov = fov;
    camera.position.set(
      tmpT.x + dist * Math.cos(el) * Math.sin(az),
      tmpT.y + dist * Math.sin(el),
      tmpT.z - dist * Math.cos(el) * Math.cos(az),
    );
    camera.lookAt(tmpT);
    camera.near = Math.max(1, dist * 0.004);
    camera.far = Math.max(20000, dist * 12);
    const fogN = lerp(a.fog[0], b.fog[0], s) * dist, fogF = lerp(a.fog[1], b.fog[1], s) * dist;
    return { dist, fogN, fogF };
  }

  // ── Seçim ──
  const pickables = [...sensors.items, ...borings.items, ...usc.items, ...quakes.items];
  let selected = null, hover = null;
  let lastW = 1, lastH = 1;

  function pick(ndcX, ndcY, pointerType) {
    const r = pointerType === 'touch' || pointerType === 'pen' ? 32 : 22;
    let best = null, bd = r;
    const v = new THREE.Vector3();
    for (const it of pickables) {
      if ((it.a ?? 0) < 0.6) continue;
      v.copy(it.pos);
      if (it.kind === 'sondaj') v.y -= 6;
      v.project(camera);
      if (v.z > 1) continue;
      const d = Math.hypot(((v.x - ndcX) * lastW) / 2, ((v.y - ndcY) * lastH) / 2);
      if (d < bd) { bd = d; best = it; }
    }
    return best ? { kind: best.kind, id: best.id, data: best.data } : null;
  }

  function select(id) { selected = id ?? null; }

  // ── Kare ──
  function update(st) {
    const P = st.reduced ? st.exact : st.p;
    lastW = st.w; lastH = st.h;
    hover = st.hover ?? null;
    if (st.selected !== undefined && st.selected !== selected) selected = st.selected;
    const { fogN, fogF } = resolveCamera(P, st);

    // p 0,8 → 0,92: pus hızlı açılır, dalışın boş anı kısa kalsın
    const haze = 1 - ss(0.8, 0.92, P);
    const k = (1 - haze) ** 2;
    scene.fog.near = fogN * k;
    scene.fog.far = Math.max(fogF * k, 1e-3);

    // Bölüm varlıkları
    const on = (c) => ss(c - 0.3, c, P) * (1 - ss(c + 0.62, c + 0.95, P));
    const cutIn = ease(ss(1.55, 1.92, P)), cutOut = ease(ss(3.55, 3.95, P));
    const d = lerp(D_OFF, 0, cutIn * (1 - cutOut));
    setCut(cut, f, d);
    cap.update(d);
    const zm = ss(1.88, 2.0, P) * (1 - ss(3.55, 3.6, P));
    zones.setMix(zm, palette.rock);
    secLabels.visible = zm > 0.01;
    // Bölüm 3'te zon adları çekilir (temel tabakaları okunsun); not ve kot ekseni kalır
    const zl = ss(0.6, 1, zm), z3 = 1 - ss(2.55, 2.85, P) * 0.85;
    secLabels.children.forEach((l) => fade(l, (l === notLab || l.userData.eksen ? zl : zl * z3) * (st.mobile && l.userData.ikincil ? 0 : 1)));
    const sm = ss(2.6, 2.95, P) * (1 - ss(3.55, 3.62, P));
    strata.setMix(sm);
    strataLabels.children.forEach((l) => fade(l, sm));

    const wSens = Math.max(on(4), on(6) * 0.999, on(7) * 0.35, on(8) * 0.3);
    const wBor = ss(2.65, 3.0, P) * (1 - ss(3.6, 3.9, P));
    const wUsc = on(7);
    const wQ = on(5);
    const wSway = on(6);
    const wCh1 = Math.max(on(1) * (1 - haze), on(8));

    // Sensörler: bölüm 6'da yalnız Loc2 tam, bölüm 7'de sönük
    const swayQ = st.reduced ? 0 : Math.sin(2 * Math.PI * 1.0 * st.t); // 1 Hz, temsilî
    const off2 = sway.set(swayQ * wSway);
    for (const it of sensors.items) {
      let a = wSens;
      if (it.id !== 'loc2') a = Math.max(on(4), on(7) * 0.35, on(8) * 0.3, on(6) * 0.25);
      setOpacity(it.obj, a);
      it.obj.traverse((c) => { if (c.isSprite) fade(c, a > 0.5 ? a : 0); });
      const na = it.id === 'loc2' ? Math.max(on(4), on(6)) : on(4);
      fade(it.name, st.mobile ? 0 : na);
      fade(it.kisa, st.mobile ? na : 0);
      it.a = a;
      it.obj.position.copy(it.pos0 ?? (it.pos0 = it.obj.position.clone()));
      if (it.id === 'loc2') it.obj.position.add(off2);
      emph(it, a);
    }
    for (const it of borings.items) { setOpacity(it.obj, wBor); fade(it.name, wBor); it.a = wBor; emph(it, wBor); }
    for (const it of usc.items) { setOpacity(it.obj, wUsc); fade(it.name, wUsc); it.a = wUsc; emph(it, wUsc); }
    setOpacity(quakes.group, wQ);
    quakes.group.traverse((o) => { if (o.isSprite) fade(o, wQ); });
    for (const it of quakes.items) {
      const show = it.id === selected || it.id === hover || it.data.id === 'NC72282711' || it.data.id === 'NC17204';
      fade(it.name, show ? wQ : 0);
      it.a = wQ;
      emph(it, wQ);
    }
    setOpacity(sway.group, wSway);
    fade(sway.label, wSway);
    sway.env.forEach((e) => { e.visible = wSway > 0.01 && st.reduced; });
    setOpacity(ch1, wCh1 * 0.9 + 0.0001);
    // Telefonda bölüm 8'in geniş kadrajında kret ve dolusavak etiketleri üst üste biner: yalnız rezervuar adı
    ch1.children.forEach((c) => c.isSprite && fade(c, st.mobile && c !== resLab ? on(1) * (1 - haze) : wCh1));

    // Bölge arazisi: bölüm 5'te yarı saydam (yer altındaki hiposantr çizgileri görünsün)
    regionMesh.material.opacity = 1 - 0.5 * wQ;
    regionMesh.material.depthWrite = wQ < 0.5;

    // Su
    if (!st.reduced) local.water.uTime.value += st.dt || 0; // kapatınca desen olduğu yerde durur
    local.water.uAmp.value = st.reduced ? 0 : 1;

    lines.resize(st.w, st.h);
    camera.updateProjectionMatrix();
    labels.layout(camera, st.h);
  }

  function emph(it, a) {
    const s = it.id === selected ? 1.6 : it.id === hover ? 1.3 : 1;
    if (it.setScale) it.setScale(s);
    else it.obj.traverse((c) => { if (c.isMesh && c.geometry.type === 'SphereGeometry') c.scale.setScalar(s); });
    if (it.id === selected && a > 0.5) fade(it.name, a);
  }

  function setLang(l) { labels.setLang(l); }

  function dispose() {
    scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map?.dispose(); m.alphaMap?.dispose(); m.dispose(); });
    });
    texture.dispose();
    labels.dispose();
  }

  progress(1);
  return { scene, camera, update, pick, select, setLang, dispose };
}

function pointAlong(pts, s) {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = pts[i].distanceTo(pts[i - 1]);
    if (acc + l >= s) return pts[i - 1].clone().lerp(pts[i], (s - acc) / l);
    acc += l;
  }
  return pts[pts.length - 1].clone();
}
