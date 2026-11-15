// Bölüm defteri: sıra, kaydırma ağırlığı ve hangi dünyanın çizdiği.
// p (kesirli bölüm) = i + t; i. bölüm [i, i+1) aralığında. Dünyalar kamera ve durumlarını p'den türetir.

export const chapters = [
  { id: 'kaliforniya', world: 'ca', weight: 2.9 },   // açılış + kart (p = 0, main.js hold), sonra p 0 → SWITCH arasında Briones'e dalış
  { id: 'baraj', world: 'briones', weight: 1.2 },     // kimlik, gerçek arazi
  { id: 'kesit', world: 'briones', weight: 1.4 },     // en büyük kesit 15+50, zonlar (Şekil 2)
  { id: 'temel', world: 'briones', weight: 1.2 },     // Orinda formasyonu, sondajlar, Vs (Şekil 3, 4)
  { id: 'sensorler', world: 'briones', weight: 1.3 }, // CSMIP 58183 Loc1–3 (Şekil 1)
  { id: 'depremler', world: 'briones', weight: 1.4 }, // bölge, episantrlar (Şekil 5, Tablo 2)
  { id: 'frekans', world: 'briones', weight: 1.4 },   // f0 ≈ 1 Hz (Tablo 5, 6, Şekil 8)
  { id: 'mikrotremor', world: 'briones', weight: 1.3 }, // USC1–7, Haziran 2024 (Tablo 3, Şekil 6, 12)
  { id: 'kaynaklar', world: 'briones', weight: 1.5 }, // kaynakça, sınırlar, kapanış
];

// Dünya geçişi: p < SWITCH → Kaliforniya sahnesi, p ≥ SWITCH → Briones sahnesi.
// Kaliforniya p ∈ [0.35, SWITCH] arasında Briones'e dalar ve SWITCH'te tamamen pus (kâğıt rengi) olur.
// Briones SWITCH'te tamamen pus başlar, p = 1.0'da açılmış olur. Geçiş pusun içinde, sıçrama görünmez.
export const SWITCH = 0.8;

export const index = Object.fromEntries(chapters.map((c, i) => [c.id, i]));

/** p'yi komşu bölümlere ayırır: { i, t, a, b } (a = chapters[i], b = chapters[i+1] ya da a). */
export function segment(p) {
  const n = chapters.length;
  const q = Math.min(Math.max(p, 0), n - 1);
  const i = Math.min(Math.floor(q), n - 1);
  return { i, t: q - i, a: chapters[i], b: chapters[Math.min(i + 1, n - 1)] };
}

export const smoothstep = (e0, e1, x) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * t;
