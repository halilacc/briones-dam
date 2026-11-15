// Ortak coğrafya yardımcıları: enlem/boylam → yerel metre, DEM yükleme ve örnekleme.
// Birim her iki dünyada da METRE. Eksenler: x = doğu, y = yukarı, z = güney (−z kuzey).

const R = 6378137;
const rad = Math.PI / 180;

/**
 * Yerel teğet düzlem (eşdikdörtgen). Briones için ~80 km'ye kadar hata < %0,1; Kaliforniya için
 * ölçek bozulması kuzey–güney boyunca ~%10 (yalnız görsel harita, ölçüm yok).
 */
export function projection(lat0, lon0) {
  const kx = R * rad * Math.cos(lat0 * rad);
  const kz = R * rad;
  return {
    lat0, lon0,
    x: (lon) => (lon - lon0) * kx,
    z: (lat) => -(lat - lat0) * kz,
    lon: (x) => lon0 + x / kx,
    lat: (z) => lat0 - z / kz,
  };
}

// Briones çerçevesinin merkezi: kret ortası istasyonu (CESMD CE58183). Briones dünyası bunu kullanır.
export const BRIONES_ORIGIN = { lat: 37.9135, lon: -122.2092 };

const cache = new Map();

/**
 * public/data/arazi.json'daki bir DEM kaydını yükler.
 * Dönüş: { w, h, kutu:[batı,güney,doğu,kuzey], heights: Float32Array (m, NaN = deniz/NoData), sample(lat, lon) }
 * Satır 0 kuzey kenarı, sütun 0 batı kenarı. Izgara enlem/boylamda doğrusal.
 */
export async function loadDem(meta) {
  if (cache.has(meta.dosya)) return cache.get(meta.dosya);
  const promise = (async () => {
    const res = await fetch(`${import.meta.env.BASE_URL}${meta.dosya}`);
    if (!res.ok) throw new Error(`DEM yüklenemedi: ${meta.dosya} (${res.status})`);
    const raw = new Int16Array(await res.arrayBuffer());
    const heights = new Float32Array(raw.length);
    for (let i = 0; i < raw.length; i++) heights[i] = raw[i] === meta.nodata ? NaN : raw[i] * meta.olcek;
    const { w, h, kutu } = meta;
    const [W, S, E, N] = kutu;
    /** Bilineer örnek; kutu dışında ya da NoData'da NaN. */
    function sample(lat, lon) {
      const fx = ((lon - W) / (E - W)) * w - 0.5;
      const fy = ((N - lat) / (N - S)) * h - 0.5;
      if (fx < 0 || fy < 0 || fx > w - 1 || fy > h - 1) return NaN;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = Math.min(x0 + 1, w - 1), y1 = Math.min(y0 + 1, h - 1);
      const tx = fx - x0, ty = fy - y0;
      const a = heights[y0 * w + x0], b = heights[y0 * w + x1];
      const c = heights[y1 * w + x0], d = heights[y1 * w + x1];
      return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
    }
    return { ...meta, heights, sample };
  })();
  cache.set(meta.dosya, promise);
  return promise;
}

export async function loadJson(path) {
  if (cache.has(path)) return cache.get(path);
  const p = fetch(`${import.meta.env.BASE_URL}${path}`).then((r) => {
    if (!r.ok) throw new Error(`${path} yüklenemedi (${r.status})`);
    return r.json();
  });
  cache.set(path, p);
  return p;
}
