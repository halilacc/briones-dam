// Yerel karo (dem_briones + uydu görüntüsü), rezervuar suyu ve bölge kabartması (dem_bolge).
import * as THREE from 'three';

export const SU_KOTU = 174.5; // arazi.json briones.su_kotu_m (3DEP lidar tarihindeki rezervuar yüzeyi)
export const TABAN = -80; // kesit bloğunun tabanı (m): görsel sınır, veri değil; kesit kadrajının altı boş kalmasın

/**
 * Yerel arazi ızgarası. heightAt(x, z) ağın üçgenleriyle birebir aynı yüksekliği verir
 * (kesit kapağı arazinin kesildiği çizgiye tam otursun diye).
 */
export function buildLocal(dem, proj, N, texture, palette, clipPlanes) {
  const [W, S, E, Nn] = dem.kutu;
  const x0 = proj.x(W), x1 = proj.x(E), z0 = proj.z(Nn), z1 = proj.z(S);
  // Izgara piksel merkezlerinden geçer (kenarlarda yarım piksel içeride)
  const gx0 = x0 + (x1 - x0) * (0.5 / dem.w), gx1 = x1 - (x1 - x0) * (0.5 / dem.w);
  const gz0 = z0 + (z1 - z0) * (0.5 / dem.h), gz1 = z1 - (z1 - z0) * (0.5 / dem.h);
  const hs = new Float32Array(N * N);
  const pos = new Float32Array(N * N * 3);
  const uv = new Float32Array(N * N * 2);
  for (let j = 0; j < N; j++) {
    const fy = (j * (dem.h - 1)) / (N - 1);
    for (let i = 0; i < N; i++) {
      const fx = (i * (dem.w - 1)) / (N - 1);
      const h = bilinear(dem, fx, fy);
      const k = j * N + i;
      hs[k] = h;
      pos.set([gx0 + ((gx1 - gx0) * i) / (N - 1), h, gz0 + ((gz1 - gz0) * j) / (N - 1)], k * 3);
      uv.set([(fx + 0.5) / dem.w, 1 - (fy + 0.5) / dem.h], k * 2);
    }
  }
  const idx = new Uint32Array((N - 1) * (N - 1) * 6);
  let n = 0;
  for (let j = 0; j < N - 1; j++) {
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i, b = a + 1, c = a + N, d = c + 1;
      idx.set([a, c, b, b, c, d], n);
      n += 6;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: texture, clippingPlanes: clipPlanes });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'arazi-yerel';

  const dx = (gx1 - gx0) / (N - 1), dz = (gz1 - gz0) / (N - 1);
  function heightAt(x, z) {
    let fx = (x - gx0) / dx, fz = (z - gz0) / dz;
    if (fx < 0 || fz < 0 || fx > N - 1 || fz > N - 1) return NaN;
    const i = Math.min(Math.floor(fx), N - 2), j = Math.min(Math.floor(fz), N - 2);
    const tx = fx - i, tz = fz - j;
    const a = hs[j * N + i], b = hs[j * N + i + 1], c = hs[(j + 1) * N + i], d = hs[(j + 1) * N + i + 1];
    // üçgenler (a,c,b) ve (b,c,d): köşegen b–c
    return tx + tz <= 1 ? a + (b - a) * tx + (c - a) * tz : d + (c - d) * (1 - tx) + (b - d) * (1 - tz);
  }

  // Etek: karonun dört kenarından TABAN'a inen duvar (bölge arazisiyle arada boşluk görünmesin)
  const edge = [];
  for (let i = 0; i < N; i++) edge.push([i, 0]);
  for (let j = 1; j < N; j++) edge.push([N - 1, j]);
  for (let i = N - 2; i >= 0; i--) edge.push([i, N - 1]);
  for (let j = N - 2; j >= 0; j--) edge.push([0, j]);
  const sp = new Float32Array(edge.length * 6);
  edge.forEach(([i, j], k) => {
    const v = j * N + i;
    sp.set([pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], pos[v * 3], TABAN, pos[v * 3 + 2]], k * 6);
  });
  const si = [];
  for (let k = 0; k < edge.length - 1; k++) {
    const a = k * 2, b = a + 1, c = a + 2, d = a + 3;
    si.push(a, b, c, c, b, d);
  }
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sgeo.setIndex(si);
  const skirt = new THREE.Mesh(sgeo, new THREE.MeshBasicMaterial({ color: palette.rock, side: THREE.DoubleSide, clippingPlanes: clipPlanes }));

  // Rezervuar maskesi: 3DEP'te su yüzeyi altında kalan ve 172 m'ye indirilmiş hücrelerin büyük bağlı kümeleri
  const mask = reservoirMask(dem);
  const water = buildWater(mask, dem, { x0, x1, z0, z1 }, palette, clipPlanes);
  function inWater(x, z) {
    const fx = ((x - x0) / (x1 - x0)) * dem.w, fy = ((z - z0) / (z1 - z0)) * dem.h;
    const i = Math.floor(fx), j = Math.floor(fy);
    if (i < 0 || j < 0 || i >= dem.w || j >= dem.h) return false;
    return mask[j * dem.w + i] === 1;
  }

  return { mesh, skirt, water, heightAt, inWater, bounds: { x0: gx0, x1: gx1, z0: gz0, z1: gz1 } };
}

function bilinear(dem, fx, fy) {
  const { w, h, heights } = dem;
  const x0 = Math.min(Math.floor(fx), w - 2), y0 = Math.min(Math.floor(fy), h - 2);
  const tx = fx - x0, ty = fy - y0;
  const a = heights[y0 * w + x0], b = heights[y0 * w + x0 + 1], c = heights[(y0 + 1) * w + x0], d = heights[(y0 + 1) * w + x0 + 1];
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
}

function reservoirMask(dem) {
  const { w, h, heights } = dem;
  const flat = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) flat[i] = Math.abs(heights[i] - 172) < 0.01 ? 1 : 0;
  const comp = new Int32Array(w * h).fill(-1);
  const stack = new Int32Array(w * h);
  const sizes = [];
  let id = 0;
  for (let s = 0; s < w * h; s++) {
    if (!flat[s] || comp[s] >= 0) continue;
    let top = 0, count = 0;
    stack[top++] = s;
    comp[s] = id;
    while (top) {
      const k = stack[--top];
      count++;
      const x = k % w, y = (k - x) / w;
      if (x > 0 && flat[k - 1] && comp[k - 1] < 0) { comp[k - 1] = id; stack[top++] = k - 1; }
      if (x < w - 1 && flat[k + 1] && comp[k + 1] < 0) { comp[k + 1] = id; stack[top++] = k + 1; }
      if (y > 0 && flat[k - w] && comp[k - w] < 0) { comp[k - w] = id; stack[top++] = k - w; }
      if (y < h - 1 && flat[k + w] && comp[k + w] < 0) { comp[k + w] = id; stack[top++] = k + w; }
    }
    sizes.push(count);
    id++;
  }
  // Rezervuar 3DEP'te ince bir dikişle iki parçaya bölünmüş: büyük kümelerin hepsi alınır
  const total = sizes.reduce((x, y) => x + y, 0);
  const keep = sizes.map((n) => n > total * 0.02);
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = comp[i] >= 0 && keep[comp[i]] ? 1 : 0;
  // 3DEP'te su altında düzleştirilmemiş dar şeritler var (ör. 153 m'lik bir oluk): düz kümeden en çok
  // 12 piksel (~35 m) uzaktaki, su kotunun altındaki hücreler de suya katılır
  let front = [];
  for (let i = 0; i < w * h; i++) if (out[i]) front.push(i);
  for (let step = 0; step < 12 && front.length; step++) {
    const next = [];
    for (const k of front) {
      const x = k % w;
      for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) {
        if (n < 0 || n >= w * h || out[n] || !(heights[n] < 174.5)) continue;
        out[n] = 1;
        next.push(n);
      }
    }
    front = next;
  }
  return out;
}

function buildWater(mask, dem, b, palette, clipPlanes) {
  // Maske dokusu (yarım çözünürlük, 1 piksel genişletilmiş): su düzlemi kıyıda arazinin altına girer
  const w = dem.w / 2, h = dem.h / 2;
  const data = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let m = 0;
      for (let dj = -1; dj <= 2 && !m; dj++) {
        for (let di = -1; di <= 2 && !m; di++) {
          const x = i * 2 + di, y = j * 2 + dj;
          if (x >= 0 && y >= 0 && x < dem.w && y < dem.h && mask[y * dem.w + x]) m = 255;
        }
      }
      const k = ((h - 1 - j) * w + i) * 4; // doku satır 0 = güney
      data[k] = data[k + 1] = data[k + 2] = data[k + 3] = m;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const geo = new THREE.PlaneGeometry(b.x1 - b.x0, b.z1 - b.z0, 1, 1);
  geo.rotateX(-Math.PI / 2);
  geo.translate((b.x0 + b.x1) / 2, SU_KOTU, (b.z0 + b.z1) / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: palette.worldWater, roughness: 0.32, metalness: 0, alphaMap: tex, alphaTest: 0.5, clippingPlanes: clipPlanes,
  });
  const uTime = { value: 0 };
  const uAmp = { value: 1 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.uniforms.uAmp = uAmp;
    sh.uniforms.uDeep = { value: palette.worldWaterDeep };
    sh.uniforms.uLight = { value: palette.worldWaterLight };
    sh.vertexShader = 'varying vec2 vWxz;\n' + sh.vertexShader.replace(
      '#include <worldpos_vertex>',
      '#include <worldpos_vertex>\nvWxz = (modelMatrix * vec4(transformed, 1.0)).xz;',
    );
    sh.fragmentShader = `uniform float uTime;
uniform float uAmp;
uniform vec3 uDeep;
uniform vec3 uLight;
varying vec2 vWxz;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.1 + 3.7) + 0.15 * vnoise(p * 4.3 + 9.1); }
` + sh.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      {
        // Stilize dalga: rüzgâr yönünde uzamış, düz tonlu katmanlar (kullanıcının örnek görseli gibi).
        // Ölçek metre: lekeler ~60 m eninde, ~250 m boyunda. uTime animasyon kapalıyken ilerlemez (world.js).
        float t = uTime;
        vec2 q = vec2(vWxz.x * 0.004, vWxz.y * 0.016);
        vec2 w = vec2(vnoise(q * 1.6 + vec2(0.0, t * 0.05)), vnoise(q * 1.3 + vec2(5.2 - t * 0.04, 1.3)));
        vec2 r = q + 0.75 * w + vec2(t * 0.025, 0.0);
        float n = fbm(r);
        float m = fbm(r * 1.9 + vec2(11.0, t * 0.03));
        vec3 col = mix(uDeep, diffuseColor.rgb, smoothstep(0.40, 0.42, n));
        col = mix(col, mix(diffuseColor.rgb, uLight, 0.45), smoothstep(0.58, 0.60, n));
        float line = 1.0 - smoothstep(0.008, 0.018, abs(m - 0.52));
        col = mix(col, uLight, line * smoothstep(0.50, 0.56, n));
        diffuseColor.rgb = col;
      }`,
    ).replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      {
        vec2 q = vWxz * 0.11;
        float a = sin(q.x * 1.3 + uTime * 0.8) * cos(q.y * 1.1 - uTime * 0.6);
        float c = sin(q.x * 0.6 - q.y * 1.7 + uTime * 1.1) + 0.5 * sin(q.x * 2.9 + q.y * 2.3 - uTime * 1.7);
        vec3 pert = vec3(a, 0.0, c) * 0.05 * uAmp;
        normal = normalize(normal + (viewMatrix * vec4(pert, 0.0)).xyz);
      }`,
    );
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'rezervuar';
  mesh.renderOrder = 1;
  return { mesh, uTime, uAmp, maskTex: tex };
}

/**
 * Bölge kabartması: kâğıt tonları + gölgelendirme (taban renkleri tokens.css'ten), deniz worldSea.
 * Yerel karonun altındaki üçgenler atılır, kenardakilerin içerideki köşeleri indirilir (dikiş/z-fighting yok).
 */
export function buildRegion(dem, proj, M, localBox, palette) {
  const [W, S, E, N] = dem.kutu;
  const pos = new Float32Array(M * M * 3);
  const col = new Float32Array(M * M * 3);
  const hs = new Float32Array(M * M);
  const inside = new Uint8Array(M * M);
  const sea = new Uint8Array(M * M);
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < M; i++) {
      const fx = (i * (dem.w - 1)) / (M - 1), fy = (j * (dem.h - 1)) / (M - 1);
      let h = bilinear(dem, fx, fy);
      const k = j * M + i;
      if (Number.isNaN(h)) { sea[k] = 1; h = 0; }
      const lon = W + ((fx + 0.5) / dem.w) * (E - W), lat = N - ((fy + 0.5) / dem.h) * (N - S);
      const x = proj.x(lon), z = proj.z(lat);
      const ins = x > localBox.x0 && x < localBox.x1 && z > localBox.z0 && z < localBox.z1;
      inside[k] = ins ? 1 : 0;
      hs[k] = h;
      pos.set([x, ins ? h - 80 : h, z], k * 3);
    }
  }
  // Gölgelendirme (KB'den ışık, 45°), merkezi farklar
  const L = new THREE.Vector3(-1, 1.4, -1).normalize();
  const cx = (pos[3] - pos[0]), cz = (pos[M * 3 + 2] - pos[2]);
  const lo = palette.worldLand, hi = palette.worldLandHigh, seaC = palette.worldSea, c = new THREE.Color();
  const nrm = new THREE.Vector3();
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < M; i++) {
      const k = j * M + i;
      if (sea[k]) { col.set([seaC.r, seaC.g, seaC.b], k * 3); continue; }
      const hl = hs[j * M + Math.max(i - 1, 0)], hr = hs[j * M + Math.min(i + 1, M - 1)];
      const hu = hs[Math.max(j - 1, 0) * M + i], hd = hs[Math.min(j + 1, M - 1) * M + i];
      nrm.set(-(hr - hl) / (2 * cx), 1, -(hd - hu) / (2 * cz)).normalize();
      const shade = 1 + 0.9 * (nrm.dot(L) - L.y);
      c.copy(lo).lerp(hi, Math.min(1, Math.max(0, hs[k] / 900)) ** 0.8).multiplyScalar(Math.min(1.08, Math.max(0.55, shade)));
      col.set([c.r, c.g, c.b], k * 3);
    }
  }
  const idx = [];
  for (let j = 0; j < M - 1; j++) {
    for (let i = 0; i < M - 1; i++) {
      const a = j * M + i, b = a + 1, cc = a + M, d = cc + 1;
      if (inside[a] && inside[b] && inside[cc] && inside[d]) continue;
      idx.push(a, cc, b, b, cc, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, depthWrite: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'arazi-bolge';
  return mesh;
}
