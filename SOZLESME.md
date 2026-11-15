# Site sözleşmesi (agent'lar için)

Site: Kaliforniya barajlarının 3D haritası → Briones Barajı'nın kaydırmayla ilerleyen 3D anlatımı. Tez yan çalışması (baraj dinamiği). TR + EN. Vite + three 0.186 (GSAP ve Lenis yok, kaydırma yerel). Çalıştırma: `npm run dev` (5174). Her agent kendi test sayfasını kendi portunda çalıştırır (aşağıda).

## Kesin kurallar

1. **Yalnız kaynak.** Her sayı, metin ve grafik bir kaynağa dayanır: Ilgac vd. (2025) makalesi (`../briones/ham/makale/*.pdf`, metni `tools/makale.txt`), CESMD, DSOD, NID, USGS, GEM, OSM. Kendi hesabımız (spektral oran, kendi grafiklerimiz, şekilden göz kararı okunmuş sayılar) sitede YOK. Bir şey şekilden çizildiyse (ör. kesit zonları) sahnede ve `content.md`'de "Şekil 2a'dan çizildi, yaklaşık" diye işaretlenir. Animasyonlar (mod şekli salınımı) "temsilî, simülasyon değil" diye işaretlenir.
2. **Makale lisansı CC BY-NC-ND 4.0.** Şekiller değiştirilmeden kullanılır (yalnız sayfadan kırpılır), şekil numarası ve atıfla. Şeklin üstüne çizilmez.
3. **Şekil 1 ile Şekil 6 çelişkisi:** Şekil 6'da Loc2/Loc3 etiketleri yer değiştirmiş. Loc2 = kret ortası (Şekil 1, metin, CESMD).
4. **Yükseklik tanımı:** DSOD 83,2 m mansap topuğundan krete; makale 78 m (en büyük kesit, tabanı belirtilmemiş). İkisi kaynağıyla birlikte verilir, birbirinin yerine kullanılmaz. Türkiye listesindeki "temelden" yükseklikle karşılaştırılmaz.
5. **CESMD `pga_yapi_g` (pga_str) bazı depremlerde düşey bileşen.** Kret/zemin oranı olarak gösterilmez.
6. Renkler yalnız `src/styles/tokens.css`'ten (`readPalette()` → `palette.worldSky` gibi). Koda ham renk değeri yazılmaz; gerekirse tokens.css'e yeni `--color-*` eklenir ve not edilir.
7. Kendi dosyaların dışına yazma. Paylaşılan dosyalarda (tokens.css, chapters.js, geo.js) değişiklik gerekiyorsa en küçük ekleme yap ve raporda belirt.
8. `prefers-reduced-motion`'a göre animasyonu KAPATMA (kullanıcının Windows'unda animasyon efektleri kapalı, sorgu hep "reduce" döner). Sakin kip yalnız `state.reduced` (uygulama içi ayar) ile.
9. Dokunmatik: hover yok varsayılır, dokunma = seç. Dokunma hedefi ≥ 44 px. Görünmez öğeler `pointer-events: none` + `visibility: hidden`.

## Veri (`public/data/`, `tools/veri_hazirla.py` üretir)

| Dosya | İçerik |
|---|---|
| `barajlar.json` | `{alanlar, satirlar}`; 1536 baraj (DSOD+NID). `cesmd_kayit` > 0 olan 41 baraj. Briones `id = CA00172`. |
| `faylar.json` | GEM aktif faylar, Kaliforniya kutusu: `{faylar:[{ad, tip, c:[[lon,lat],…]}]}` |
| `sinir.json` | Kaliforniya sınırı (Natural Earth 50m): `{halkalar:[[[lon,lat],…]]}` |
| `depremler.json` | CE58183'ün 19 depremi; `makalede: true` olan 16'sı makalenin Tablo 2'si |
| `briones.json` | OSM kret çizgisi, Loc1–3 (kanallar, yönler), DH-1/2, USC1–7 (Tablo 3), CESMD istasyonu |
| `arazi.json` + `dem_ca.bin`, `dem_bolge.bin`, `dem_briones.bin` | USGS 3DEP, Int16 LE, `yükseklik_m = değer × olcek`, `nodata` = deniz. Satır 0 kuzey. Kutular arazi.json'da. `briones.su_kotu_m = 174.5` (rezervuar; altındaki arazi 172 m'ye indirildi) |
| `goruntu_briones.jpg` | USGS ImageryOnly 2048², `briones` DEM'iyle aynı kutu (enlem/boylamda doğrusal) |

Yardımcılar: `src/geo.js` → `projection(lat0, lon0)`, `BRIONES_ORIGIN`, `loadDem(meta)` (`sample(lat, lon)` bilineer), `loadJson(path)`.

## Dünya arayüzü

Her dünya modülü şunu dışa aktarır:

```js
export async function createWorld(ctx) → world
// ctx = { renderer, palette, data, quality: { mobile, dpr }, onProgress(0..1) }
//   data = { arazi, barajlar, faylar, sinir, depremler, briones }  (main.js önceden yükler; DEM'leri dünya kendisi loadDem ile yükler)

world = {
  scene,                       // THREE.Scene; background = palette.paper, fog rengi = palette.paper
  camera,                      // THREE.PerspectiveCamera; aspect'i main ayarlar
  update(state),               // her kare; state aşağıda
  pick(ndcX, ndcY),            // → null | { kind, id, data }  (ekran uzayında en yakın nesne, ~22 px yarıçap; dokunmatikte ~32 px)
  select(id | null),           // vurgulama (seçili nesne)
  setLang('tr' | 'en'),        // sahnedeki etiketler varsa
  dispose(),
}
// Kaliforniya dünyası ayrıca: setLayers({ barajlar: bool, cesmd: bool, faylar: bool })
```

`state = { p, exact, t, dt, w, h, mobile, reduced, pointer: { x, y, inside }, hover, selected, lang }`

- `p`: yumuşatılmış kesirli bölüm (kamera ve görsel durum buna göre). `exact`: kaydırmanın tam değeri (etkileşim kapısı için).
- Bölümler `src/chapters.js`'te. Dünya kendi bölümlerinin kamera uç noktalarını (masaüstü + mobil) kendi tutar ve komşu bölümler arasında yumuşak geçiş yapar. Aynı `p` her zaman aynı kareyi verir (ileri, geri, sıçrama, yeniden yükleme).
- **Geçiş:** `p ≥ SWITCH (0.8)` iken main Briones'i çizer, altında Kaliforniya'yı. Kaliforniya p 0.35 → 0.8 arasında Briones'e (37.9135, −122.2092) dalar ve p = 0.8'de ekran tamamen `palette.paper` rengidir (sis). Briones p = 0.8'de tamamen `palette.paper` başlar, p = 1.0'da açılmıştır. Ton eşleme yok (`NoToneMapping`), böylece sis rengi DOM kâğıdıyla birebir aynı.
- **Kart alanı:** metin kartı masaüstünde solda (~27rem), mobilde sahnenin altından sayfayla akar (sahne üst %52'de). Main, kamerayı `setViewOffset` ile serbest alanın ortasına kaydırır (lens kaydırma). Dünyalar `setViewOffset` ÇAĞIRMAZ; konuyu kadrajın ortasına koyar.
- Çizim döngüsü main'de (tek renderer, `renderer.localClippingEnabled = true`). Dünya kendi `requestAnimationFrame`'ini açmaz. Görünmeyen dünyanın `update`'i çağrılmaz.
- `state.reduced` → ortam animasyonu yok (salınım, parıltı), kamera doğrudan `exact`'e.

## Bütçe

| | masaüstü | mobil |
|---|---|---|
| üçgen (görünen) | ≤ 700k | ≤ 250k |
| çizim çağrısı | ≤ 120 | ≤ 60 |
| doku | ≤ 4096² toplam birkaç adet | ≤ 2048² |
| gölgeli ışık | 1 | 0–1 |

Etiket gerekiyorsa CanvasTexture sprite; yazı tipi `var(--font-mono)` / `var(--font-display)` (main `document.fonts.ready` sonrası dünyaları kurar).

## Dosya sahipliği

| Kim | Dosyalar |
|---|---|
| Ana oturum | `index.html`, `src/main.js`, `src/conductor.js`, `src/chapters.js`, `src/geo.js`, `src/palette.js`, `src/ui/**`, `src/styles/**`, `vercel.json`, `tools/` |
| Agent A (Kaliforniya) | `src/ca/**`, `dev/ca.html` (test sayfası, port 5175) |
| Agent B (Briones) | `src/briones/**`, `dev/briones.html` (test sayfası, port 5176) |
| Agent C (içerik) | `src/content/**`, `public/fig/**`, `content.md` |

Test sayfası: `npx vite --port 517X --strictPort` ile `site/` içinden; sayfa `p` için bir kaydırıcı ve `mobile` düğmesi içerir, dünyayı main'deki gibi kurar (WebGLRenderer, NoToneMapping, sRGB çıktı, `localClippingEnabled`, DPR ≤ 2). Testten sonra sunucuyu kapat.
