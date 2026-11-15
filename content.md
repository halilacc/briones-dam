# İçerik defteri

Sitedeki her iddianın ve sayının kaynağı. Metin: `src/content/bolumler.js`. Makale: Ilgac vd. (2025), Soils and Foundations 65(4), 101664, DOI 10.1016/j.sandf.2025.101664 (metni `tools/makale.txt`, sayfa numaraları yayıncı PDF'inin sayfaları). "Bölüm" makalenin bölüm numarası.

Kural (SOZLESME.md): sitede yalnız kaynakta yazan değerler var. NOTLAR.md'de "kendi hesabım", "kendi okumam", "göz kararı", "yorumum", "hipotez" diye işaretli hiçbir değer kullanılmadı (ör. kesitten okunan kotlar, temelden 89–95 m, Sa oranları, kayma kirişi Vs tahmini, kret/zemin PGA oranları).

## Açılış ve kapanış

| İfade | Kaynak |
|---|---|
| "78 metrelik", "78-metre" | En büyük yükseklik 78 m, Ilgac vd. 2025, Bölüm 2 (DSOD'un 83,2 m'si ayrı tanım, Baraj bölümünde) |
| "saniyede yaklaşık bir kez", "yaklaşık 1 Hz" | Kret ortasında medyan f₀ ≈ 1 Hz, Ilgac vd. 2025, Bölüm 5. 1 Hz'in günlük dille söylenişi; yeni bir değer değil. Kayıtlar düşük şiddette (PGA < 0,2 g), kart metninde yazıyor |
| 1 Hz dalgası (frekans bölümü) | Temsilî: dalga boyu ekranda 1 saniyede geçer; ölçüm kaydı değil, kutuda ve sahnede öyle yazıyor |

## Kaliforniya

| İddia | Değer | Kaynak |
|---|---|---|
| Baraj sayısı | 1536 (DSOD 1229 + yalnız NID'de 307) | `public/data/barajlar.json` (DSOD açık veri "i17 California Jurisdictional Dams", veri tarihi 1 Ekim 2025, + NID), `kaynak` alanı sayıldı; ARASTIRMA.md |
| Yükseklik tanımı | mansap topuğundan krete | DSOD resmi listesi, Data Definitions sayfası; NID `damHeight` (eski dere yatağından); ARASTIRMA.md |
| Temelden yükseklik | 372 barajda (NID `structuralHeight`) | `barajlar.json` `yapisal_yukseklik_m` dolu satırlar |
| CESMD kaydı olan baraj | 41 | `barajlar.json` `cesmd_kayit` > 0 |
| Briones'te kayıtlı deprem | 19 | CESMD CE58183 kayıt özetleri (`depremler.json`) |
| Fay çizgileri | GEM Global Active Faults | `faylar.json` (Styron & Pagani 2020, CC BY-SA 4.0) |
| Yapı PGA uyarısı | bazı kayıtlarda düşey bileşen | CESMD kayıt özeti PDF'i, 2025 Berkeley (0,162 g kret ortası düşey); NOTLAR.md Adım 3 "Düzeltme" |

Panel alanları `barajlar.json` sütunlarından; "en yakın fay ve uzaklık" GEM çizgisine geometrik uzaklık (veri hazırlama betiği hesaplıyor), panelde "gösterge niteliğinde" notuyla.

## Baraj

| İddia | Değer | Kaynak |
|---|---|---|
| Sahip, yıl, amaç | EBMUD, 1964, su temini | Makale Bölüm 2 (s. 3) |
| Vadi | Bear Creek'in açtığı yamuk vadi | Bölüm 2 |
| Yer | Contra Costa, Körfez Bölgesi | Bölüm 2; DSOD `county` |
| En büyük yükseklik | 78 m (256 ft) | Bölüm 2 |
| Kret uzunluğu | 626,7 m (2056 ft) | Bölüm 2 |
| Kret genişliği | 15,3 m (50 ft) | Bölüm 2 |
| Şevler | memba 2,8–3:1, mansap 2,7–2,9:1, banketler | Bölüm 2 |
| Topuktan krete yükseklik | 83,2 m (273 ft) | DSOD 2024 resmi listesi (31-15 Briones satırı) ve DSOD açık veri; NID `damHeight` de 273 ft |
| Kret uzunluğu | 640 m (2100 ft) | DSOD açık veri `Dam_Length_feet` (resmi PDF listede kret uzunluğu yok); NID `damLength` de 2100 ft |
| 78 m'nin tabanı belirtilmemiş | | Bölüm 2'de yalnız "maximum height"; SOZLESME.md kural 4 |
| Şekil | Şekil 2b | s. 5 |

## Kesit

| İddia | Değer | Kaynak |
|---|---|---|
| Dört zon, Zon III iki kaynaklı | | Bölüm 2 (s. 3) |
| Malzeme kaynağı | Briones ve Orinda formasyonları | Bölüm 2 (s. 4) |
| Zon I / II / III malzemesi | siltaşı-kumlu killitaş / düşük ince daneli konglomera, kumtaşı, kumlu siltaşı / killitaş | Bölüm 2 (s. 4) |
| Zon III "görece geçirimsiz kil çekirdek" | | Bölüm 2 (s. 4), makalenin ifadesi |
| Zon III memba şevinde, riprap altında | | Şekil 2a ve Şekil 3 (çizimin düzeni, sayı okunmadı) |
| Beton perde | 2,1 m (7 ft), eksen boyunca | Bölüm 2 (s. 3) |
| Enjeksiyon perdesi | 15,2 m (50 ft) derin delikler, packer ile basınçlı | Bölüm 2 (s. 4) |
| Drenaj battaniyesi, düşük boşluk suyu basıncı | | Bölüm 2 (s. 4) |
| Zon I φ, Zon II φ | 23,1 ± 4°, 27,6 ± 3° (CIUTX, toplam gerilme) | Tablo 1 (EBMUD 1967) |
| Gövdede Vs ölçümü yok | | Bölüm 2 (s. 4), Bölüm 7 |
| En büyük kesit istasyonu | 15+50, 1:1 ölçek | Şekil 2a başlığı |

## Temel

| İddia | Değer | Kaynak |
|---|---|---|
| Orinda formasyonu, antiklinal, birden çok tabaka | | Bölüm 2 (s. 4), Şekil 3 |
| Kret ekseni altında killitaş baskın | | Bölüm 2 (s. 4) |
| Çatlaksız kaya φ, c | 42°, 460 kPa | Bölüm 2 (EBMUD 1967) |
| DH-1, DH-2 | 2015, sol yaslanma, OYO suspension logging | Bölüm 2 (s. 5; TERRA 2016) |
| Sondaj koordinatları | DH-1 37,91106 / −122,20387; DH-2 37,91085 / −122,20474 | Bölüm 2 (s. 5) |
| Vs30, yalnız killitaş, alt sınır | 525 m/s | Bölüm 2, Şekil 4b (şekilde yazılı) |
| Vs30, tüm kaya türleri | ≈ 587 m/s | Bölüm 2 (s. 5) |
| Açık yamaç, dolgu altında daha yüksek olabilir | | Bölüm 2 (s. 5) |
| Serbest basınç dayanımı | 1240–5000 kPa | Bölüm 2 (s. 5; TERRA 2016) |
| Yaslanma kaydı SSR referansı | | Bölüm 2 (s. 5), Bölüm 5.2 |
| Şekil 3'teki "180 m Crest Elevation" | şekilde yazılı; metinde kullanılmadı, yalnız alt metinde | Şekil 3 |

## Sensörler

| İddia | Değer | Kaynak |
|---|---|---|
| CSMIP, 1975, üç nokta | Loc1 sol yaslanma, Loc2 kret ortası, Loc3 sol kret | Bölüm 2 (s. 3), Şekil 1 |
| 9 kanal, her noktada iki yatay bir düşey | | Şekil 1 (kanal 1–9), CESMD istasyon sayfası ve yerleşim PDF'i |
| Kret sensörleri barajın enine/boyuna yönünde | | Bölüm 2 (s. 3) |
| Kanal 4: 218°, kanal 7: 228° | | Şekil 1 (şekilde yazılı); CESMD yerleşimi aynı |
| Yaslanma yönleri 2014'te değişti | 31° ve 121° → 0° (360°) ve 90° | Bölüm 2 (s. 3, "after 06/24/2014"); CESMD V2 başlıkları |
| Analiz yönleri (kret ortası) | enine 38°, boyuna 128° | Bölüm 5.3 (s. 16); sitede metne girmedi |
| Şekil 6 etiket hatası | Loc2/Loc3 yer değiştirmiş | Şekil 1, Bölüm 2, Bölüm 5.3 ("USC-3 … left crest, USC-4 … center crest") ile karşılaştırma; SOZLESME.md kural 3 |
| Loc2 ve Loc3 sahne konumu | USC4 ve USC3 koordinatları, yaklaşık | Bölüm 5.3: "USC-1, USC-3, and USC-4 are co-located with strong motion sensors at the left abutment, left crest, and center crest"; Tablo 3 |

Not: yaslanmada hangi kanalın 0°, hangisinin 90° olduğu kaynaklar arasında çelişkili (aşağıda). Site metni kanal eşlemesi vermiyor.

## Depremler

| İddia | Değer | Kaynak |
|---|---|---|
| Üç doğrultu atımlı fay sistemi | Hayward-Rodgers Creek, San Andreas, Concord-Green Valley | Bölüm 3 (s. 5) |
| 16 deprem, 2003–2021 | | Tablo 2 (RSN 2–17; en eski 4 Eyl 2003, en yeni 28 Haz 2021, yerel saat) |
| Mw 3,3–6,0 | | Bölüm 3 (s. 8), Tablo 2 |
| Episantr 6–35 km | | Bölüm 3 (s. 8) |
| PGA 0,01–0,18 g, iki yatay bileşenin geometrik ortalaması | | s. 8 |
| En büyük: 0,18 g, sol kret, 20 Temmuz 2007 Piedmont, Mw 4,2 (12 km) | | s. 8 |
| Filtre 0,30–40 Hz, CESMD işlemesi | | Bölüm 3 (s. 5), Bölüm 5.1 |
| Ek üç kayıt: 1984 Morgan Hill, 12 Ocak 2025 Pleasant Hill, 22 Eylül 2025 Berkeley | makalede yok | CESMD (`depremler.json`, `makalede: false`) |
| Şekil | Şekil 5 | s. 9 |

İpuçlarındaki büyüklük CESMD özetinden. Tablo 2 ile CESMD büyüklükleri sekiz depremde 0,1 farklı (CESMD bunlarda ML veriyor):

| Deprem (Tablo 2, yerel tarih) | Tablo 2 Mw | CESMD M |
|---|---|---|
| Piedmont 20 Ara 2006 | 3,6 | 3,7 Ml |
| Berkeley 22 Ara 2006 | 3,5 | 3,6 ML |
| Berkeley 23 Ara 2006 | 3,3 | 3,4 ML |
| Lafayette 1 Mar 2007 | 4,1 | 4,2 ML |
| San Leandro 23 Ağu 2011 | 3,5 | 3,6 ML |
| Berkeley 27 Eki 2011 | 3,5 | 3,6 ML |
| El Cerrito 5 Mar 2012 | 3,9 | 4,0 ML |
| Berkeley 4 Eyl 2003 | 3,8 | 3,9 Ml |

Diğer sekiz depremde değerler aynı.

## Frekans

| İddia | Değer | Kaynak |
|---|---|---|
| eHVSR tanımı | yatay / düşey Fourier genliği, aynı nokta | Bölüm 5.1 (s. 12) |
| SSR tanımı | kret / sol yaslanma Fourier genliği | Bölüm 5.2 (s. 12) |
| Kret ortası, medyan eğri: eHVSR enine 0,9; boyuna 1,1–1,4 Hz | | Tablo 5 |
| SSR enine ve boyuna 1,2 Hz | | Tablo 5 |
| mHVSR enine 0,8–1,0, boyuna 0,7–0,8 Hz | | Tablo 5 (sitede ölçüm kutusunda yok) |
| SSR deprem başına, enine 1,1 Hz, σ<sub>ln</sub> 0,1 | | Tablo 6 |
| Medyan f0 ≈ 1 Hz, en büyük log standart sapma 0,3 | | Bölüm 6 (s. 21), Özet |
| f0 ile deprem parametreleri arasında eğilim yok | amax, Arias, Repi, Rhyp, CAV, PGD, PGV, ortalama periyot | Bölüm 5.2 (s. 13), Şekil 11 |
| Düşük şiddet, PGA < 0,2 g | | s. 8, s. 14 |
| Sol kret SSR 2,4 / 3,1 Hz barajı temsil etmiyor | dolusavak yanında, sığ kısım | Bölüm 5.2 (s. 12), Tablo 5 |
| Şekil | Şekil 8 | s. 13 |

Metinde "doğrusal tepki" iddiası yok: makale yalnız düşük şiddetli kayıtların barajın doğrusal temel davranışını tanımak için uygun olduğunu söylüyor (s. 8). Site de bunu aşmıyor.

## Mikrotremor

| İddia | Değer | Kaynak |
|---|---|---|
| 2 Haziran 2024, üç yazar | Nweke, Athanasopoulos-Zekkos, Ilgac | Bölüm 4 (s. 8) |
| 7 nokta, USC1–7 | yaslanma, kret, gövde ortası, topuk | Bölüm 4, Tablo 3, Şekil 6 |
| 30–45 cm çukur, kova | | Bölüm 4 (s. 9) |
| Trillium Compact 120 s, Pegasus kayıtçı | | Bölüm 4 (s. 9), Şekil 7 |
| Kret ortası (USC4) f0 0,7–1 Hz | | Bölüm 5.3 (s. 18, s. 20) |
| H/V genliği kret ortasında 15–25 | | Bölüm 5.3 (s. 20: "higher amplitudes of 15–25") |
| Yaslanma ve topukta düz eğri ya da küçük tepe, genlik 2–6 | | Bölüm 5.3 (s. 18) |
| 0,15 Hz tepe barajla ilgisiz; rezervuar dalgası, rüzgâr, derin kaya kontrastı | | Bölüm 5.3 (s. 16–17) |
| USC1/3/4 = Loc1/3/2 ile aynı yerde | | Bölüm 5.3 (s. 16) |
| Şekil | Şekil 6 (etiket notuyla) | s. 10 |

## Şekiller (`public/fig/`)

PDF'teki gömülü görüntüler pymupdf `extract_image` ile alındı. İçerik değiştirilmedi, üstüne çizilmedi. Yalnız WebP'ye (kalite 82) çevrildi; genişliği 1600 px'i aşan 2a, 2b ve 3 Lanczos ile 1600 px'e küçültüldü. CC lisansları biçim değişikliği gibi teknik değişikliklere izin veriyor (uyarlama sayılmıyor).

| Dosya | Makale | PDF sayfası | Boyut (px) | KB | Bölüm |
|---|---|---|---|---|---|
| sekil-01.webp | Şekil 1 | 4 | 1420 × 1150 | 282 | sensörler |
| sekil-02a.webp | Şekil 2a | 5 | 1600 × 381 (aslı 1942) | 48 | kesit |
| sekil-02b.webp | Şekil 2b | 5 | 1600 × 356 (aslı 1954) | 35 | baraj |
| sekil-03.webp | Şekil 3 | 7 | 1600 × 526 (aslı 1940) | 73 | temel |
| sekil-04a.webp | Şekil 4a | 7 | 1421 × 1832 | 107 | (ek) |
| sekil-04b.webp | Şekil 4b | 8 | 1421 × 1844 | 81 | (ek, Vs30 kaynağı) |
| sekil-05.webp | Şekil 5 | 9 | 1421 × 1836 | 298 | depremler |
| sekil-06.webp | Şekil 6 | 10 | 1421 × 1154 | 270 | mikrotremor |
| sekil-07.webp | Şekil 7 | 11 | 1417 × 1065 | 97 | (ek) |
| sekil-08.webp | Şekil 8 | 13 | 1421 × 1830 | 147 | frekans |
| sekil-12.webp | Şekil 12 | 17 | 1417 × 1870 | 315 | (ek) |

Lisans: PDF s. 1, "This is an open access article under the CC BY-NC-ND license (http://creativecommons.org/licenses/by-nc-nd/4.0/)". Her altyazı "Ilgac vd. (2025), Şekil N. CC BY-NC-ND 4.0" ile biter.

## Şekilden çizilen ve temsilî öğeler

- **3D kesit ve zon sınırları:** Şekil 2a esas alınarak çizildi, yaklaşık (sahnede ve kaynaklar bölümünde yazıyor).
- **Kret ortası salınımı (frekans bölümü):** temsilî, simülasyon değil. Mod şekli makalede ölçülmedi.
- **Loc2 ve Loc3 konumu:** makalede koordinat yok; aynı yerdeki USC4 ve USC3 koordinatları (Tablo 3), yaklaşık.
- **Rezervuar yüzeyi:** USGS 3DEP lidar tarihindeki yüzey (`arazi.json`), makaledeki işletme kotu değil.
- **Kret çizgisi:** OSM way 663024587; OSM çizgisi kretten uzun olabilir.

## Çelişkiler ve dikkat

- **Yaslanma kanal yönleri.** Makale (s. 3): "(31° and 121°) to (90° and 360°)", kanal eşlemesi yok. Şekil 1: kanal 1 doğu (90°), kanal 3 kuzey. CESMD V2 başlıkları (2014 South Napa'dan itibaren): kanal 1 360°, kanal 3 90°; 2012 ve öncesi kanal 1 31°, kanal 3 121°. NOTLAR.md CESMD ile aynı. `briones.json` CESMD başlıklarını izliyor (kanal 1 = 360°, kanal 3 = 90°) ve ipucunda Şekil 1'in okları ters çizdiğini yazıyor. Bölüm metni eşleme vermiyor.
- **Zon III.** Metin "relatively impervious clay core" diyor; Şekil 2a ve 3 Zon III'ü memba şevinde, eksendeki zonu Zon I olarak gösteriyor. Site ikisini de kaynağıyla veriyor.
- **Deprem yılı aralığı.** Makale s. 5: "Between 1984 and 2021 … 16 earthquake recordings"; Tablo 2 ise 2003–2021. Sitede Tablo 2 esas.
- **Makale içi küçük tutarsızlıklar (sitede kullanılmadı):** s. 10 "center crest, right crest and left abutment" (sağ kret sensörü yok); s. 12 "left crest (Loc2)" (Loc3 olmalı); Şekil 8 başlığında g–h panelleri e–f diye yazılmış; Bölüm 5.1 boyuna eHVSR "1–1.4 Hz", Tablo 5 "1.1–1.4"; kret ortası boyuna mHVSR genliği metinde 15–15,5, Tablo 4'te 19,4 ve 15,7; Tablo 6'nın mHVSR satırında yönler metin (s. 17) ve Tablo 4'e göre ters (enine 0,7 ± 0,2 ve 0,8 ± 0,3 olmalı, tabloda bu boyuna sütununda).
- **Tablo 6 belirsizliği** logaritmik standart sapma (σ<sub>ln</sub>, birimsiz); metin "1.1 ± 0.2 Hz" yazıyor. Site σ<sub>ln</sub> olarak veriyor.

## Kaynak taraması (2026-10-19)

- **Makale:** bölüm metnindeki, ölçüm kutularındaki ve şekil altyazılarındaki her sayı `tools/makale.txt` ile karşılaştırıldı; hepsi tutuyor. Şekil 1, 3 ve 7'nin alt metinleri şeklin kendisiyle karşılaştırıldı.
- **Veri:** 1536 / 1229 / 307 / 372 / 41 / 19 `barajlar.json` ve `depremler.json`'dan yeniden sayıldı; Tablo 2'deki 16 Mw değeri `Mw_tablo2` ile aynı; Tablo 3 koordinat ve kotları `briones.json` ile aynı.
- **Web:** makale künyesi Crossref'le (Soils and Foundations 65(4), 101664, CC BY-NC-ND 4.0), GEM künyesi ve lisansı (CC BY-SA 4.0) GitHub README ve Crossref'le, OSM way 663024587 (`ref:US:NID` CA00172), NID CA00172 (273 ft, 2100 ft, 1964) ve CESMD istasyon sayfası (9 kanal, 1975) doğrulandı. EBMUD tarih sayfası barajın 1964'te bittiğini yazıyor (bir EBMUD ihale belgesi 1965 diyor; sitede makalenin 1964'ü). Kaynakçadaki bütün bağlantılar açılıyor (water.ca.gov, usgs.gov ve naturalearthdata.com tarayıcı olmayan isteklere 403/406 dönüyor, tarayıcı başlığıyla 200).
- **Düzeltilen:** haritadaki DSOD verisi Eylül 2024 PDF'i değil, açık veri (1 Ekim 2025); kaynak satırı, ölçüm kutusu ve kaynakça buna göre düzeltildi. Kret uzunluğu 640 m resmi PDF'te yok, kaynağı "DSOD" (açık veri). Zon II malzemesine kumlu siltaşı eklendi.
