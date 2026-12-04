// Site metni (TR + EN). Her sayının kaynağı content.md'de.
// Kural: yalnız kaynakta yazan değerler; kendi hesabım, şekilden göz kararı okuma yok (SOZLESME.md).
// Satır içi yalnız <sub>, <sup>, <strong>.

const MAKALE = 'Ilgac vd. 2025';
const ARTICLE = 'Ilgac et al. 2025';
const LISANS = 'CC BY-NC-ND 4.0';

// Makaleden çıkarılan şekiller (public/fig/). Gömülü görüntüler değiştirilmeden alındı;
// yalnız WebP'ye çevrildi, genişliği 1600 px'i aşan 2a, 2b ve 3 küçültüldü.
export const sekiller = {
  '01': {
    src: 'fig/sekil-01.webp', w: 1420, h: 1150,
    tr: {
      alt: 'Hava fotoğrafı üzerinde Briones Barajı’nın planı: gövde sınırı, dolusavak, kret ortasında Loc 2, sol krette Loc 3, sol yaslanmada Loc 1 ivmeölçeri, kanal numaraları ve yön okları (218°, 228°, 90°); yaslanmada DH-1 ve DH-2 sondajları.',
      altyazi: 'Briones Barajı’nın planı ve CSMIP 58183 istasyonunun üç ölçüm noktası: Loc 1 sol yaslanma, Loc 2 kret ortası, Loc 3 sol kret.',
    },
    en: {
      alt: 'Plan of Briones Dam on an aerial photo: embankment outline, spillway, accelerometers Loc 2 at mid crest, Loc 3 at the left crest and Loc 1 on the left abutment, with channel numbers and direction arrows (218°, 228°, 90°); borings DH-1 and DH-2 on the abutment.',
      altyazi: 'Plan of Briones Dam and the three locations of CSMIP station 58183: Loc 1 left abutment, Loc 2 mid crest, Loc 3 left crest.',
    },
  },
  '02a': {
    src: 'fig/sekil-02a.webp', w: 1600, h: 381,
    tr: {
      alt: 'En büyük kesitin memba-mansap çizimi: eksende ve mansap topuğunda Zon I, iki yanda Zon II, memba şevinde riprap kaplamanın altında Zon III; filtre malzemesi, sıyrılmış eski zemin yüzeyi, altta Orinda formasyonu. Düşey eksen kot (m).',
      altyazi: 'Barajın en büyük kesiti (istasyon 15+50), memba-mansap yönünde, 1:1 ölçek.',
    },
    en: {
      alt: 'Upstream-downstream drawing of the maximum section: Zone I at the axis and at the downstream toe, Zone II on both sides, Zone III under the riprap on the upstream slope; filter material, stripped original ground surface, Orinda formation below. Vertical axis is elevation (m).',
      altyazi: 'Maximum section of the dam (station 15+50), upstream to downstream, 1:1 scale.',
    },
  },
  '02b': {
    src: 'fig/sekil-02b.webp', w: 1600, h: 356,
    tr: {
      alt: 'Baraj ekseni boyunca boyuna profil, mansaba bakış: kret çizgisi, eski zemin yüzeyi (kesikli), sağlam kayaya kadar sıyrılmış yüzey, beton perde ve enjeksiyon perdesi zonu; sol yaslanma solda, sağ yaslanma sağda, altta Orinda formasyonu.',
      altyazi: 'Baraj ekseni boyunca boyuna profil, mansaba bakış, 1:1 ölçek.',
    },
    en: {
      alt: 'Longitudinal profile along the dam axis, looking downstream: top of dam, original ground surface (dashed), surface stripped to competent rock, concrete cutoff wall and grout curtain zone; left abutment on the left, right abutment on the right, Orinda formation below.',
      altyazi: 'Longitudinal profile along the dam axis, looking downstream, 1:1 scale.',
    },
  },
  '03': {
    src: 'fig/sekil-03.webp', w: 1600, h: 526,
    tr: {
      alt: 'İstasyon 8+00 kesiti: baraj zonları I, II, III ve altında kıvrılmış siltaşı-killitaş, kumtaşı, konglomera ve volkanik tüf tabakaları; lejantta makaslanmış zon ve fay işaretleri; kret kotu 180 m.',
      altyazi: 'Barajın altındaki sık ara katkılı, kıvrımlı jeoloji (istasyon 8+00 kesiti).',
    },
    en: {
      alt: 'Section at station 8+00: embankment zones I, II and III over folded siltstone-claystone, sandstone, conglomerate and volcanic tuff beds; legend marks sheared zones and faults; crest elevation 180 m.',
      altyazi: 'Highly interbedded, folded geology beneath the dam (section at station 8+00).',
    },
  },
  '04a': {
    src: 'fig/sekil-04a.webp', w: 1421, h: 1832,
    tr: {
      alt: 'DH-1 (dolu işaret) ve DH-2 (boş işaret) sondajlarında 0–35 m derinlik boyunca kayma ve basınç dalgası hızı profilleri.',
      altyazi: 'Sol yaslanmadaki DH-1 ve DH-2 sondajlarında kayma ve basınç dalgası hız profilleri.',
    },
    en: {
      alt: 'Shear and compression wave velocity profiles from 0 to 35 m depth in borings DH-1 (closed symbols) and DH-2 (open symbols).',
      altyazi: 'Shear and compression wave velocity profiles in borings DH-1 and DH-2 on the left abutment.',
    },
  },
  '04b': {
    src: 'fig/sekil-04b.webp', w: 1421, h: 1844,
    tr: {
      alt: 'DH-1 ve DH-2 sondajlarında kaya türüne göre işaretlenmiş kayma dalgası hızları (killitaş, kumlu killitaş, kumtaşı, konglomera) ve yalnız killitaşa uydurulmuş kesikli doğru; şekilde Vs30 = 525 m/s yazıyor.',
      altyazi: 'Kaya türüne göre kayma dalgası hızı; yalnız killitaş için Vs₃₀ = 525 m/s.',
    },
    en: {
      alt: 'Shear wave velocities in borings DH-1 and DH-2 marked by rock type (claystone, sandy claystone, sandstone, conglomerate) with a dashed line fitted to claystone only; the figure reads Vs30 = 525 m/s.',
      altyazi: 'Shear wave velocity by rock type; claystone only gives Vs₃₀ = 525 m/s.',
    },
  },
  '05': {
    src: 'fig/sekil-05.webp', w: 1421, h: 1836,
    tr: {
      alt: 'Körfez Bölgesi haritasında Briones Barajı (yıldız) ve EQ-2 ile EQ-17 arası numaralı 16 depremin episantrları, Mw değerleriyle: South Napa (Mw 6,0) kuzeyde, Berkeley ve Piedmont depremleri güneybatıda, Lafayette ve Pleasant Hill doğuda, San Leandro ve San Lorenzo güneyde.',
      altyazi: 'Kayıtlı 16 depremin episantrları ve Briones Barajı’nın yeri.',
    },
    en: {
      alt: 'Bay Area map with Briones Dam (star) and the epicenters of 16 earthquakes numbered EQ-2 to EQ-17 with Mw values: South Napa (Mw 6.0) to the north, Berkeley and Piedmont events to the southwest, Lafayette and Pleasant Hill to the east, San Leandro and San Lorenzo to the south.',
      altyazi: 'Epicenters of the 16 recorded earthquakes and the location of Briones Dam.',
    },
  },
  '06': {
    src: 'fig/sekil-06.webp', w: 1421, h: 1154,
    tr: {
      alt: 'Hava fotoğrafı üzerinde mikrotremor noktaları USC1–USC7 (turuncu yıldız), CSMIP ivmeölçerleri ve DH-1, DH-2 sondajları. Bu şekilde Loc2 ve Loc3 etiketleri yer değiştirmiş.',
      altyazi: 'Haziran 2024 mikrotremor ölçüm noktaları. Şekildeki Loc2 ve Loc3 etiketleri ters: kret ortası Loc2 (Şekil 1).',
    },
    en: {
      alt: 'Aerial photo with microtremor points USC1–USC7 (orange stars), CSMIP accelerometers and borings DH-1 and DH-2. The Loc2 and Loc3 labels are swapped in this figure.',
      altyazi: 'Microtremor measurement points, June 2024. The Loc2 and Loc3 labels are swapped here: the mid crest is Loc2 (Fig. 1).',
    },
  },
  '07': {
    src: 'fig/sekil-07.webp', w: 1417, h: 1065,
    tr: {
      alt: 'Taşıma çantasında sismometre, dört kanallı kayıtçı, 5 Ah LiFePO pil ve GNSS anteni; yanında sensör ve güç kabloları.',
      altyazi: 'Ölçüm düzeneği: sismometre, Pegasus kayıtçı, kablolar ve pil.',
    },
    en: {
      alt: 'Carrying case with the seismometer, a four-channel digital recorder, a 5 Ah LiFePO battery and a GNSS antenna; sensor and power cords beside it.',
      altyazi: 'Sensor setup: seismometer, Pegasus digitizer, cords and battery.',
    },
  },
  '08': {
    src: 'fig/sekil-08.webp', w: 1421, h: 1830,
    tr: {
      alt: 'Kret ortası için sekiz panel, solda enine, sağda boyuna yön: (a, b) tüm kayıtla eHVSR, (c, d) S dalgası penceresiyle eHVSR, (e, f) kret / sol yaslanma oranı (SSR), (g, h) yöntemlerin medyan eğrileri. Gri çizgiler tek tek depremler, kesikli çizgi medyan, mavi bant ±1σ. Yatay eksen frekans (Hz), logaritmik.',
      altyazi: 'Kret ortasında eHVSR ve SSR sonuçları: gri çizgiler depremler, kesikli çizgi medyan, mavi bant standart sapma.',
    },
    en: {
      alt: 'Eight panels for the mid crest, transverse on the left and longitudinal on the right: (a, b) eHVSR from the entire record, (c, d) eHVSR from the S-wave window, (e, f) crest to left abutment ratio (SSR), (g, h) median curves of the methods. Gray lines are individual earthquakes, the dashed line is the median, the blue band is ±1σ. Horizontal axis is frequency (Hz), logarithmic.',
      altyazi: 'eHVSR and SSR results at the mid crest: gray lines are earthquakes, the dashed line is the median, the blue band is one standard deviation.',
    },
  },
  '12': {
    src: 'fig/sekil-12.webp', w: 1417, h: 1870,
    tr: {
      alt: 'Dört saha fotoğrafı: (a) USC1 noktasında çukura yerleştirilmiş sismometre ve pusula, (b) USC3 noktasında kovayla örtülmüş sensör ve kayıtçı çantası, (c) USC4 noktasında kova ve açık çanta, (d) topukta USC7 noktası.',
      altyazi: 'Ortam titreşimi ölçümünden saha fotoğrafları: USC1, USC3, USC4 ve USC7.',
    },
    en: {
      alt: 'Four field photos: (a) seismometer in a shallow hole with a compass at USC1, (b) sensor under a bucket and the recorder case at USC3, (c) bucket and open case at USC4, (d) point USC7 at the toe.',
      altyazi: 'Field photos from the ambient noise survey: USC1, USC3, USC4 and USC7.',
    },
  },
};

const sekilNo = (no) => no.replace(/^0/, '');

/** Bir şeklin bölüm kartı için { src, alt, altyazi, kaynak } hâli. */
export function sekil(no, lang) {
  const s = sekiller[no];
  const t = s[lang];
  const kaynak = lang === 'tr'
    ? `Ilgac vd. (2025), Şekil ${sekilNo(no)}. ${LISANS}`
    : `Ilgac et al. (2025), Fig. ${sekilNo(no)}. ${LISANS}`;
  return { src: s.src, w: s.w, h: s.h, alt: t.alt, altyazi: `${t.altyazi} ${kaynak}`, kaynak };
}

export const bolumler = {
  kaliforniya: {
    tr: {
      baslik: 'Kaliforniya’da 1536 baraj',
      giris: [
        'Haritadaki her nokta, eyaletin baraj güvenliği kurumu DSOD’un ya da federal envanter NID’in listesindeki bir baraj.',
        'CESMD’de deprem kaydı olan baraj sayısı 41. Fay çizgileri GEM aktif fay derlemesinden.',
        'Bilgilerini görmek için bir baraj seç. Aşağı kaydırınca harita Briones Barajı’na iner.',
      ],
      olcumler: [
        { etiket: 'Baraj (DSOD + NID)', deger: '1536', kaynak: 'DSOD, NID' },
        { etiket: 'Yalnız NID’de olan', deger: '307', kaynak: 'NID' },
        { etiket: 'CESMD kaydı olan baraj', deger: '41', kaynak: 'CESMD' },
        { etiket: 'Briones’te kayıtlı deprem', deger: '19', kaynak: 'CESMD' },
      ],
      sekil: null,
      not: 'Yükseklikler mansap topuğundan krete ölçülüyor; Türkiye listelerindeki temelden yükseklikle aynı şey değil. Temelden yükseklik toplu olarak yalnız NID’de ve 372 barajda var. CESMD’nin yapı PGA değeri bazı kayıtlarda düşey bileşen; kret/zemin oranı olarak okunmamalı.',
    },
    en: {
      baslik: 'California’s 1,536 dams',
      giris: [
        'Each point is a dam on the list of the state Division of Safety of Dams (DSOD) or the federal National Inventory of Dams (NID).',
        'CESMD holds earthquake records for 41 of these dams. Fault traces come from the GEM Global Active Faults compilation.',
        'Select a dam to see its details. Scroll down and the map descends to Briones Dam.',
      ],
      olcumler: [
        { etiket: 'Dams (DSOD + NID)', deger: '1,536', kaynak: 'DSOD, NID' },
        { etiket: 'Listed only in NID', deger: '307', kaynak: 'NID' },
        { etiket: 'Dams with CESMD records', deger: '41', kaynak: 'CESMD' },
        { etiket: 'Earthquakes recorded at Briones', deger: '19', kaynak: 'CESMD' },
      ],
      sekil: null,
      not: 'Heights run from the downstream toe to the crest, not from the foundation. Foundation-based height is available in bulk only from NID, for 372 dams. The CESMD structure PGA is a vertical component in some records, so it should not be read as a crest-to-ground ratio.',
    },
  },

  baraj: {
    tr: {
      baslik: 'Briones Barajı',
      giris: [
        'East Bay Municipal Utility District (EBMUD) Briones’i 1964 yılında, Bear Creek’in açtığı yamuk kesitli vadide su temini için yaptı. Baraj Contra Costa ilçesinde, San Francisco Körfez Bölgesi’nde.',
        'Makale en büyük yüksekliği 78 m, kret uzunluğunu 626,7 m veriyor. DSOD mansap topuğundan krete 83,2 m ve 640 m yazıyor. Makale yüksekliğin hangi tabandan ölçüldüğünü belirtmiyor; iki değer kaynağıyla birlikte verilir, birbirinin yerine kullanılmaz.',
      ],
      olcumler: [
        { etiket: 'En büyük yükseklik', deger: '78 m', kaynak: `${MAKALE}, Bölüm 2` },
        { etiket: 'Yükseklik, topuktan krete', deger: '83,2 m', kaynak: 'DSOD 2024' },
        { etiket: 'Kret uzunluğu', deger: '626,7 m', kaynak: `${MAKALE}, Bölüm 2` },
        { etiket: 'Kret uzunluğu', deger: '640 m', kaynak: 'DSOD' },
        { etiket: 'Kret genişliği', deger: '15,3 m', kaynak: `${MAKALE}, Bölüm 2` },
      ],
      sekil: sekil('02b', 'tr'),
      not: 'Şevler (yatay:düşey) memba tarafında 2,8–3:1, mansap tarafında 2,7–2,9:1; mansapta geniş banketler var (Ilgac vd. 2025).',
    },
    en: {
      baslik: 'Briones Dam',
      giris: [
        'The East Bay Municipal Utility District (EBMUD) built Briones in 1964 for water supply, in a trapezoidal valley cut by Bear Creek. The dam is in Contra Costa County, in the San Francisco Bay Area.',
        'The paper gives a maximum height of 78 m and a crest length of 626.7 m. DSOD lists 83.2 m from the downstream toe to the crest and 640 m. The paper does not say which base its height is measured from, so the two values are given with their sources and are not interchangeable.',
      ],
      olcumler: [
        { etiket: 'Maximum height', deger: '78 m', kaynak: `${ARTICLE}, Sect. 2` },
        { etiket: 'Height, toe to crest', deger: '83.2 m', kaynak: 'DSOD 2024' },
        { etiket: 'Crest length', deger: '626.7 m', kaynak: `${ARTICLE}, Sect. 2` },
        { etiket: 'Crest length', deger: '640 m', kaynak: 'DSOD' },
        { etiket: 'Crest width', deger: '15.3 m', kaynak: `${ARTICLE}, Sect. 2` },
      ],
      sekil: sekil('02b', 'en'),
      not: 'Slopes (horizontal:vertical) are 2.8–3:1 upstream and 2.7–2.9:1 downstream, with several large benches downstream (Ilgac et al. 2025).',
    },
  },

  kesit: {
    tr: {
      baslik: 'En büyük kesit ve zonlar',
      giris: [
        'Dolgu malzemesi barajın çevresindeki Briones ve Orinda formasyonlarından alındı. Zon I siltaşı ve kumlu killitaş, Zon II ince danesi az konglomera, kumtaşı ve kumlu siltaşı, Zon III killitaş. Makale Zon III için “görece geçirimsiz kil çekirdek” diyor; Şekil 2a üzerinde bu zon memba şevi boyunca, riprap kaplamanın altında uzanıyor.',
        'Eksen boyunca 2,1 m kalınlıkta beton perde var. Kayaya 15,2 m derinlikte delikler açılıp basınçla enjeksiyon yapıldı. Memba tarafındaki drenaj battaniyesi sızan suyu mansap topuğuna taşıyor, gövdede boşluk suyu basıncı düşük kalıyor.',
      ],
      olcumler: [
        { etiket: 'Beton perde kalınlığı', deger: '2,1 m', kaynak: `${MAKALE}, Bölüm 2` },
        { etiket: 'Enjeksiyon deliği derinliği', deger: '15,2 m', kaynak: `${MAKALE}, Bölüm 2` },
        { etiket: 'Zon I, φ (CIUTX, toplam gerilme)', deger: '23,1 ± 4°', kaynak: `${MAKALE}, Tablo 1` },
        { etiket: 'Zon II, φ (CIUTX, toplam gerilme)', deger: '27,6 ± 3°', kaynak: `${MAKALE}, Tablo 1` },
      ],
      sekil: sekil('02a', 'tr'),
      not: '3D kesit ve zon sınırları Şekil 2a esas alınarak çizildi, yaklaşık. Gövde malzemesinde kayma dalgası hızı ölçümü yok (Ilgac vd. 2025).',
    },
    en: {
      baslik: 'Maximum section and zones',
      giris: [
        'The fill came from the nearby Briones and Orinda formations. Zone I is siltstone and sandy claystone, Zone II low-fines conglomerate, sandstone and sandy siltstone, Zone III claystone. The paper calls Zone III the “relatively impervious clay core”; Fig. 2a shows it along the upstream slope, under the riprap.',
        'A 2.1 m thick concrete cutoff wall follows the axis, and a grout curtain was drilled 15.2 m into the rock. An upstream drainage blanket carries seepage to the downstream toe and keeps pore pressures low.',
      ],
      olcumler: [
        { etiket: 'Cutoff wall thickness', deger: '2.1 m', kaynak: `${ARTICLE}, Sect. 2` },
        { etiket: 'Grout hole depth', deger: '15.2 m', kaynak: `${ARTICLE}, Sect. 2` },
        { etiket: 'Zone I, φ (CIUTX, total stress)', deger: '23.1 ± 4°', kaynak: `${ARTICLE}, Table 1` },
        { etiket: 'Zone II, φ (CIUTX, total stress)', deger: '27.6 ± 3°', kaynak: `${ARTICLE}, Table 1` },
      ],
      sekil: sekil('02a', 'en'),
      not: 'The 3D section and zone boundaries are drawn from Fig. 2a and are approximate. No shear wave velocity was measured in the embankment (Ilgac et al. 2025).',
    },
  },

  temel: {
    tr: {
      baslik: 'Orinda formasyonu üstünde',
      giris: [
        'Barajın altındaki kaya Orinda formasyonu. Killitaş, siltaşı, kumtaşı ve konglomera tabakaları antiklinal biçiminde kıvrılıp aşınmış, bu yüzden taban birden çok tabakaya oturuyor. Kret ekseninin altında killitaş baskın.',
        'Sol yaslanmada 2015 yılında iki sondaj açıldı (DH-1, DH-2) ve hızlar OYO suspension logging ile ölçüldü. Yalnız killitaş için Vs₃₀ alt sınırı 525 m/s, bütün kaya türleriyle yaklaşık 587 m/s. Ölçüm açık yamaçta yapıldı; dolgunun altında üst yük yüzünden daha yüksek olabilir.',
      ],
      olcumler: [
        { etiket: 'Vs₃₀, yalnız killitaş (alt sınır)', deger: '525 m/s', kaynak: `${MAKALE}, Şekil 4b` },
        { etiket: 'Vs₃₀, tüm kaya türleri', deger: '≈ 587 m/s', kaynak: `${MAKALE}, Bölüm 2` },
        { etiket: 'Serbest basınç dayanımı', deger: '1240–5000 kPa', kaynak: `${MAKALE}, Bölüm 2 (TERRA 2016)` },
        { etiket: 'Çatlaksız kaya, φ ve c', deger: '42°, 460 kPa', kaynak: `${MAKALE}, Bölüm 2 (EBMUD 1967)` },
      ],
      sekil: sekil('03', 'tr'),
      not: 'Sondaj yerleri makalede verilen koordinatlardan. Yaslanma sensörü bu sondajların yakınında; makale onun kayıtlarını SSR için kaya referansı olarak kullanıyor.',
    },
    en: {
      baslik: 'On the Orinda formation',
      giris: [
        'The bedrock is the Orinda formation. Claystone, siltstone, sandstone and conglomerate beds were folded into an anticline and eroded, so the base of the dam rests on several layers. Claystone dominates under the crest axis.',
        'Two borings on the left abutment, DH-1 and DH-2, were logged in 2015 with OYO suspension logging. Claystone alone gives a lower-bound Vs₃₀ of 525 m/s; all rock types give about 587 m/s. The borings are on a free-field outcrop, so Vs₃₀ under the embankment may be higher.',
      ],
      olcumler: [
        { etiket: 'Vs₃₀, claystone only (lower bound)', deger: '525 m/s', kaynak: `${ARTICLE}, Fig. 4b` },
        { etiket: 'Vs₃₀, all rock types', deger: '≈ 587 m/s', kaynak: `${ARTICLE}, Sect. 2` },
        { etiket: 'Unconfined compressive strength', deger: '1240–5000 kPa', kaynak: `${ARTICLE}, Sect. 2 (TERRA 2016)` },
        { etiket: 'Unfractured rock, φ and c', deger: '42°, 460 kPa', kaynak: `${ARTICLE}, Sect. 2 (EBMUD 1967)` },
      ],
      sekil: sekil('03', 'en'),
      not: 'Boring locations are the coordinates given in the paper. The abutment sensor sits near these borings; the paper uses its records as the rock reference for SSR.',
    },
  },

  sensorler: {
    tr: {
      baslik: 'CSMIP istasyonu 58183',
      giris: [
        'Kaliforniya Kuvvetli Yer Hareketi Gözlem Programı (CSMIP) barajı 1975 yılında üç noktadan ölçmeye başladı: sol yaslanma (Loc1), kret ortası (Loc2) ve sol kret (Loc3). Her noktada üç kanal var, ikisi yatay, biri düşey.',
        'Kretteki sensörler barajın enine ve boyuna yönüne göre yerleştirildi. Yaslanmadaki iki yatay kanalın yönü 2014 yılında değişti: önce 31° ve 121°, sonra 0° (kuzey) ve 90° (doğu).',
      ],
      olcumler: [
        { etiket: 'Kuruluş', deger: '1975', kaynak: `${MAKALE}, Bölüm 2` },
        { etiket: 'Kanal sayısı', deger: '9', kaynak: 'CESMD; Şekil 1' },
        { etiket: 'Enine kanal yönü, kret ortası (4)', deger: '218°', kaynak: `${MAKALE}, Şekil 1` },
        { etiket: 'Enine kanal yönü, sol kret (7)', deger: '228°', kaynak: `${MAKALE}, Şekil 1` },
      ],
      sekil: sekil('01', 'tr'),
      not: 'Makalenin 6 numaralı şeklinde Loc2 ve Loc3 etiketleri yer değiştirmiş. Kret ortası Loc2: Şekil 1, makale metni ve CESMD yerleşimi bunu gösteriyor. Kretteki iki noktanın sahnedeki yeri, makaleye göre onlarla aynı yerde duran USC4 ve USC3 noktalarının koordinatından (yaklaşık).',
    },
    en: {
      baslik: 'CSMIP station 58183',
      giris: [
        'The California Strong Motion Instrumentation Program (CSMIP) instrumented the dam in 1975 at three locations: left abutment (Loc1), mid crest (Loc2) and left crest (Loc3). Each location has three channels, two horizontal and one vertical.',
        'The crest sensors are aligned with the transverse and longitudinal directions of the dam. The two horizontal channels on the abutment were turned in 2014, from 31° and 121° to 0° (north) and 90° (east).',
      ],
      olcumler: [
        { etiket: 'Installed', deger: '1975', kaynak: `${ARTICLE}, Sect. 2` },
        { etiket: 'Channels', deger: '9', kaynak: 'CESMD; Fig. 1' },
        { etiket: 'Transverse channel, mid crest (4)', deger: '218°', kaynak: `${ARTICLE}, Fig. 1` },
        { etiket: 'Transverse channel, left crest (7)', deger: '228°', kaynak: `${ARTICLE}, Fig. 1` },
      ],
      sekil: sekil('01', 'en'),
      not: 'In Fig. 6 of the paper the Loc2 and Loc3 labels are swapped. The mid crest is Loc2, as Fig. 1, the text and the CESMD layout show. The two crest locations in the scene use the coordinates of USC4 and USC3, which the paper says are co-located with them (approximate).',
    },
  },

  depremler: {
    tr: {
      baslik: 'Barajın kaydettiği depremler',
      giris: [
        'Baraj Körfez Bölgesi’nde, Hayward-Rodgers Creek, San Andreas ve Concord-Green Valley doğrultu atımlı fay sistemlerinin yakınında. Makale 2003 ile 2021 arasındaki 16 depremin CESMD kayıtlarını kullanıyor.',
        'Büyüklükler Mw 3,3 ile 6,0, episantr uzaklıkları 6 ile 35 km arasında. Barajdaki PGA 0,01 ile 0,18 g arasında (iki yatay bileşenin geometrik ortalaması). En büyük değer 20 Temmuz 2007 Piedmont depreminde (Mw 4,2) sol krette ölçüldü.',
        'CESMD’de bunlara ek üç kayıt var, makalede yok: 1984 Morgan Hill, Ocak 2025 Pleasant Hill ve Eylül 2025 Berkeley.',
      ],
      olcumler: [
        { etiket: 'Makaledeki deprem', deger: '16', kaynak: `${MAKALE}, Tablo 2` },
        { etiket: 'Büyüklük', deger: 'Mw 3,3–6,0', kaynak: `${MAKALE}, Bölüm 3` },
        { etiket: 'Episantr uzaklığı', deger: '6–35 km', kaynak: `${MAKALE}, Bölüm 3` },
        { etiket: 'PGA (yatay, geometrik ortalama)', deger: '0,01–0,18 g', kaynak: `${MAKALE}, Bölüm 3` },
        { etiket: 'Filtre bandı (CESMD işlemesi)', deger: '0,30–40 Hz', kaynak: `${MAKALE}, Bölüm 3` },
      ],
      sekil: sekil('05', 'tr'),
      not: 'İpuçlarındaki büyüklük ve PGA değerleri CESMD özetinden; büyüklük türü (ML, Mw) ve değeri Tablo 2 değerlerinden biraz farklı olabilir. CESMD’nin yapı PGA değeri bazı kayıtlarda düşey bileşen, kret/zemin oranı olarak okunmamalı.',
    },
    en: {
      baslik: 'Earthquakes recorded at the dam',
      giris: [
        'The dam sits near three strike-slip fault systems: Hayward-Rodgers Creek, San Andreas and Concord-Green Valley. The paper uses CESMD records of 16 earthquakes from 2003 to 2021.',
        'Magnitudes span Mw 3.3–6.0 and epicentral distances 6–35 km. PGA at the dam was 0.01–0.18 g (geometric mean of the horizontal components); the largest, at the left crest, came from the 20 July 2007 Piedmont earthquake (Mw 4.2).',
        'CESMD has three more records not in the paper: Morgan Hill 1984, Pleasant Hill January 2025 and Berkeley September 2025.',
      ],
      olcumler: [
        { etiket: 'Earthquakes in the paper', deger: '16', kaynak: `${ARTICLE}, Table 2` },
        { etiket: 'Magnitude', deger: 'Mw 3.3–6.0', kaynak: `${ARTICLE}, Sect. 3` },
        { etiket: 'Epicentral distance', deger: '6–35 km', kaynak: `${ARTICLE}, Sect. 3` },
        { etiket: 'PGA (horizontal, geometric mean)', deger: '0.01–0.18 g', kaynak: `${ARTICLE}, Sect. 3` },
        { etiket: 'Bandpass (CESMD processing)', deger: '0.30–40 Hz', kaynak: `${ARTICLE}, Sect. 3` },
      ],
      sekil: sekil('05', 'en'),
      not: 'Magnitudes and PGA values in the tooltips come from the CESMD summaries; the magnitude type (ML, Mw) and value can differ slightly from Table 2. The CESMD structure PGA is a vertical component in some records and should not be read as a crest-to-ground ratio.',
    },
  },

  frekans: {
    tr: {
      baslik: 'Doğal frekans: yaklaşık 1 Hz',
      giris: [
        'Makale barajın birinci mod frekansını (f₀) deprem kayıtlarından iki yolla buluyor. eHVSR aynı noktadaki yatay kaydın Fourier genliğini düşey kayda böler. SSR kret kaydını sol yaslanmadaki kayıtla oranlar.',
        'Kret ortasında medyan eğriden enine f₀, eHVSR ile 0,9 Hz, SSR ile 1,2 Hz. Makalenin vardığı sonuç: kret ortasında medyan f₀ yaklaşık 1 Hz, yöntemler arasında en büyük logaritmik standart sapma 0,3. f₀ ile deprem parametreleri arasında eğilim görülmedi; kayıtlar düşük şiddette (PGA < 0,2 g).',
      ],
      olcumler: [
        { etiket: 'eHVSR, enine', deger: '0,9 Hz', kaynak: `${MAKALE}, Tablo 5` },
        { etiket: 'eHVSR, boyuna', deger: '1,1–1,4 Hz', kaynak: `${MAKALE}, Tablo 5` },
        { etiket: 'SSR, enine ve boyuna', deger: '1,2 Hz', kaynak: `${MAKALE}, Tablo 5` },
        { etiket: 'SSR deprem başına, enine (σ<sub>ln</sub>)', deger: '1,1 Hz (0,1)', kaynak: `${MAKALE}, Tablo 6` },
      ],
      sekil: sekil('08', 'tr'),
      not: 'Sol kretteki SSR sonuçları (enine 2,4 Hz, boyuna 3,1 Hz) makaleye göre barajı temsil etmiyor: sensör dolusavağın yanında, barajın sığ kısmında. Sahnedeki salınım temsilî, simülasyon değil.',
    },
    en: {
      baslik: 'Natural frequency: about 1 Hz',
      giris: [
        'The paper derives the first-mode frequency (f₀) from earthquake records two ways. eHVSR divides a horizontal Fourier spectrum by the vertical one at the same point; SSR, the crest spectrum by the left abutment spectrum.',
        'Median curves at the mid crest give a transverse f₀ of 0.9 Hz (eHVSR) and 1.2 Hz (SSR). The paper puts the median f₀ at about 1 Hz, with a log standard deviation of at most 0.3 across methods. f₀ showed no trend with ground motion parameters; all records are low-intensity (PGA < 0.2 g).',
      ],
      olcumler: [
        { etiket: 'eHVSR, transverse', deger: '0.9 Hz', kaynak: `${ARTICLE}, Table 5` },
        { etiket: 'eHVSR, longitudinal', deger: '1.1–1.4 Hz', kaynak: `${ARTICLE}, Table 5` },
        { etiket: 'SSR, transverse and longitudinal', deger: '1.2 Hz', kaynak: `${ARTICLE}, Table 5` },
        { etiket: 'SSR per earthquake, transverse (σ<sub>ln</sub>)', deger: '1.1 Hz (0.1)', kaynak: `${ARTICLE}, Table 6` },
      ],
      sekil: sekil('08', 'en'),
      not: 'The left crest SSR results (2.4 Hz transverse, 3.1 Hz longitudinal) do not represent the dam, according to the paper: the sensor is next to the spillway, on a shallow part of the embankment. The oscillation in the scene is illustrative, not a simulation.',
    },
  },

  mikrotremor: {
    tr: {
      baslik: 'Mikrotremor ölçümü, Haziran 2024',
      giris: [
        '2 Haziran 2024 günü makalenin üç yazarı barajda yedi noktada (USC1–USC7) ortam titreşimi kaydetti: sol yaslanma, kret, gövde ortası ve topuk. Sensörler 30–45 cm derinlikte çukurlara kondu, rüzgâra karşı kovayla örtüldü.',
        'Kret ortasında (USC4) H/V tepesi 0,7 ile 1 Hz arasında, genliği 15–25. Yaslanma ve topukta eğri ya düz ya da küçük bir tepe gösteriyor, genlik 2–6. Bütün noktalarda görülen 0,15 Hz tepeyi makale barajla ilgisiz sayıyor; olası nedenler rezervuardaki dalgalar, rüzgâr ya da derindeki kaya kontrastı.',
      ],
      olcumler: [
        { etiket: 'Ölçüm noktası', deger: '7', kaynak: `${MAKALE}, Tablo 3` },
        { etiket: 'f₀, kret ortası (mHVSR)', deger: '0,7–1 Hz', kaynak: `${MAKALE}, Bölüm 5.3` },
        { etiket: 'H/V genliği, kret ortası', deger: '15–25', kaynak: `${MAKALE}, Bölüm 5.3` },
        { etiket: 'H/V genliği, yaslanma ve topuk', deger: '2–6', kaynak: `${MAKALE}, Bölüm 5.3` },
      ],
      sekil: sekil('06', 'tr'),
      not: 'Bu şekilde Loc2 ve Loc3 etiketleri yer değiştirmiş; kret ortası Loc2 (Şekil 1). Makaleye göre USC1, USC3 ve USC4 noktaları sırasıyla Loc1, Loc3 ve Loc2 ivmeölçerleriyle aynı yerde. Sensör: Trillium Compact 120 s, Pegasus kayıtçı.',
    },
    en: {
      baslik: 'Microtremor survey, June 2024',
      giris: [
        'On 2 June 2024 three of the authors recorded ambient vibration at seven points (USC1–USC7) on the abutment, crest, mid-dam and toe. Sensors sat in holes 30–45 cm deep, covered with buckets against the wind.',
        'At the mid crest (USC4) the H/V peak is at 0.7–1 Hz, amplitude 15–25. On the abutment and toe the curves are flat or show small peaks, amplitude 2–6. The paper treats the 0.15 Hz peak seen everywhere as unrelated to the dam; reservoir waves, wind or a deep rock contrast may cause it.',
      ],
      olcumler: [
        { etiket: 'Measurement points', deger: '7', kaynak: `${ARTICLE}, Table 3` },
        { etiket: 'f₀, mid crest (mHVSR)', deger: '0.7–1 Hz', kaynak: `${ARTICLE}, Sect. 5.3` },
        { etiket: 'H/V amplitude, mid crest', deger: '15–25', kaynak: `${ARTICLE}, Sect. 5.3` },
        { etiket: 'H/V amplitude, abutment and toe', deger: '2–6', kaynak: `${ARTICLE}, Sect. 5.3` },
      ],
      sekil: sekil('06', 'en'),
      not: 'The Loc2 and Loc3 labels are swapped in this figure; the mid crest is Loc2 (Fig. 1). According to the paper, USC1, USC3 and USC4 are co-located with accelerometers Loc1, Loc3 and Loc2. Sensors: Trillium Compact 120 s with Pegasus digitizers.',
    },
  },

  kaynaklar: {
    tr: {
      baslik: 'Kaynaklar ve sınırlar',
      giris: [
        'Briones bölümlerindeki sayılar Ilgac vd. (2025) makalesinden; harita DSOD, NID, CESMD ve GEM verisinden. Şekiller değiştirilmeden, numarası ve atfıyla kullanıldı.',
        'Sınırlar: 3D kesit ve zonlar Şekil 2a esas alınarak çizildi, yaklaşık. Salınım temsilî, simülasyon değil. Gövdede kayma dalgası hızı ölçümü yok. CESMD’nin yapı PGA değeri bazı kayıtlarda düşey bileşen.',
        'Bu site bağımsız bir tez yan çalışmasıdır. Makalenin yazarları ya da EBMUD tarafından hazırlanmadı, onaylanmadı.',
        'Tasarım ve geliştirme: <strong>Halil Reis Acır</strong>, Yıldız Teknik Üniversitesi. <a href="https://github.com/halilacc" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.linkedin.com/in/halil-reis-acir/" target="_blank" rel="noopener">LinkedIn</a>',
      ],
      olcumler: [
        { etiket: 'Makale şekilleri', deger: 'CC BY-NC-ND 4.0', kaynak: 'Ilgac vd. 2025' },
        { etiket: 'Fay çizgileri', deger: 'CC BY-SA 4.0', kaynak: 'GEM' },
        { etiket: 'Kret çizgisi', deger: 'ODbL', kaynak: 'OpenStreetMap' },
        { etiket: 'Arazi, görüntü, sınır', deger: 'Kamu malı', kaynak: 'USGS, Natural Earth' },
      ],
      sekil: null,
      not: null,
    },
    en: {
      baslik: 'Sources and limits',
      giris: [
        'Numbers in the Briones chapters come from Ilgac et al. (2025); the map uses DSOD, NID, CESMD and GEM data. Paper figures appear unchanged, with number and attribution.',
        'Limits: the 3D section and zones are drawn from Fig. 2a and are approximate. The oscillation is illustrative, not a simulation. The embankment has no shear wave velocity measurements. The CESMD structure PGA is vertical in some records.',
        'This site is an independent thesis side project. It was not prepared or endorsed by the authors of the paper or by EBMUD.',
        'Design and development: <strong>Halil Reis Acır</strong>, Yıldız Technical University. <a href="https://github.com/halilacc" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.linkedin.com/in/halil-reis-acir/" target="_blank" rel="noopener">LinkedIn</a>',
      ],
      olcumler: [
        { etiket: 'Paper figures', deger: 'CC BY-NC-ND 4.0', kaynak: 'Ilgac et al. 2025' },
        { etiket: 'Fault traces', deger: 'CC BY-SA 4.0', kaynak: 'GEM' },
        { etiket: 'Crest line', deger: 'ODbL', kaynak: 'OpenStreetMap' },
        { etiket: 'Terrain, imagery, border', deger: 'Public domain', kaynak: 'USGS, Natural Earth' },
      ],
      sekil: null,
      not: null,
    },
  },
};

export const kaynakca = [
  {
    kisa: 'Ilgac vd. 2025',
    tam: 'Ilgac, M., Athanasopoulos-Zekkos, A., Nweke, C.C., Ktenidou, O.-J., Peterson, K., Kayen, R.E. (2025). Embankment vibration characteristics using ground motion records and ambient noise measurements, Briones Dam, California. Soils and Foundations 65(4), 101664. CC BY-NC-ND 4.0.',
    url: 'https://doi.org/10.1016/j.sandf.2025.101664',
  },
  {
    kisa: 'CESMD',
    tam: 'California Geological Survey ve U.S. Geological Survey (2005). Center for Engineering Strong Motion Data (CESMD). doi:10.5066/P13HTZQS. İstasyon CE58183 ve kayıt özetleri.',
    url: 'https://www.strongmotioncenter.org/',
  },
  {
    kisa: 'CESMD CE58183',
    tam: 'CESMD istasyon sayfası ve sensör yerleşimi, Briones Dam, CSMIP 58183.',
    url: 'https://strongmotioncenter.org/cgi-bin/CESMD/stationhtml.pl?stationID=CE58183&network=CGS',
  },
  {
    kisa: 'DSOD',
    tam: 'California Department of Water Resources, Division of Safety of Dams. i17 California Jurisdictional Dams (açık veri, veri tarihi 1 Ekim 2025). Haritadaki eyalet barajları ve kret uzunlukları.',
    url: 'https://gis.data.cnra.ca.gov/datasets/9e02a3a4c90b4e1ba70257cc9cdf0a3b_0',
  },
  {
    kisa: 'DSOD 2024',
    tam: 'California Department of Water Resources, Division of Safety of Dams (2024). Dams within jurisdiction of the State of California, listed alphabetically by county, September 2024. Resmi liste: yükseklik tanımı ve açık veriyle karşılaştırma.',
    url: 'https://water.ca.gov/-/media/DWR-Website/Web-Pages/Programs/All-Programs/Division-of-Safety-of-Dams/Files/Publications/Annual-Data-Release/DAMS-WITHIN-JURISDICTION-OF-THE-STATE-OF-CALIFORNIA-LISTED-ALPHABETICALLY-BY-COUNTY-SEPTEMBER-2024.pdf',
  },
  {
    kisa: 'NID',
    tam: 'U.S. Army Corps of Engineers. National Inventory of Dams (NID).',
    url: 'https://nid.sec.usace.army.mil/',
  },
  {
    kisa: 'GEM',
    tam: 'Styron, R., Pagani, M. (2020). The GEM Global Active Faults Database. Earthquake Spectra 36(1_suppl), 160–180. Veri CC BY-SA 4.0.',
    url: 'https://github.com/GEMScienceTools/gem-global-active-faults',
  },
  {
    kisa: 'USGS 3DEP',
    tam: 'U.S. Geological Survey. 3D Elevation Program (yükseklik) ve The National Map USGSImageryOnly (hava görüntüsü). Kamu malı.',
    url: 'https://www.usgs.gov/3d-elevation-program',
  },
  {
    kisa: 'Natural Earth',
    tam: 'Natural Earth, 1:50m idari sınırlar. Kamu malı.',
    url: 'https://www.naturalearthdata.com/',
  },
  {
    kisa: 'OpenStreetMap',
    tam: '© OpenStreetMap katkıcıları, way 663024587 (Briones Dam, NID CA00172). ODbL.',
    url: 'https://www.openstreetmap.org/way/663024587',
  },
  {
    kisa: 'EBMUD 1967',
    tam: 'East Bay Municipal Utility District (1967). Briones Project Report. Ilgac vd. (2025) üzerinden; doğrudan okunmadı.',
    url: null,
  },
  {
    kisa: 'TERRA 2016',
    tam: 'TERRA (2016). Design of Briones Inlet/Outlet Tower Retrofits, TM-02 Results of Site-Specific VS30 Measurements. Ilgac vd. (2025) üzerinden; doğrudan okunmadı.',
    url: null,
  },
];

export const arayuz = {
  tr: {
    siteAdi: 'Briones',
    sayfa: {
      baslik: 'Briones Barajı: bir toprak baraj nasıl salınır',
      aciklama: 'Kaliforniya’daki 1536 barajın 3D haritası ve Briones Barajı’nın anlatımı: kesit, temel, CSMIP ivmeölçerleri, depremler ve doğal frekans (Ilgac vd. 2025).',
    },
    acilis: {
      baslik: '78 metrelik bir toprak baraj, depremde saniyede yaklaşık bir kez salınıyor.',
      alt: 'Kaliforniya’daki 1536 barajdan birine, Briones’e, deprem kayıtlarıyla yakından bakış.',
      kaynak: 'En büyük yükseklik 78 m, kret ortasında f<sub>0</sub> ≈ 1 Hz (Ilgac vd. 2025)',
      kaydir: 'Kaydır',
    },
    ayrinti: { sekil: 'Şekil ve notlar', not: 'Notlar', kaynakca: 'Kaynakça' },
    salinim: { yazi: 'f₀ ≈ 1 Hz', not: 'Bir dalga bir saniyede geçer. Temsilî, ölçüm kaydı değil.' },
    kapanis: {
      soz: 'Yaklaşık 1 Hz.<br>Bir barajın ritmi, kaydettiği depremlerden okunuyor.',
      not: 'Bağımsız tez yan çalışması.',
      basa: 'Başa dön',
      makale: 'Makaleyi aç',
    },
    altbaslik: 'Bir toprak barajın titreşimi',
    atla: 'İçeriğe geç',
    dil: 'EN',
    dilEtiket: 'Switch to English',
    animasyon: 'Animasyonlar',
    kapat: 'Kapat',
    yukleniyor: 'Arazi yükleniyor',
    veriHatasi: 'Veri yüklenemedi. Sayfayı yenilemeyi dene.',
    webglYok: 'Bu tarayıcıda WebGL çalışmıyor, 3D sahne açılamadı. Metinler ve şekiller okunabilir.',
    kaydir: 'Kaydırarak ilerle',
    cetvelEtiket: 'Bölümler',
    cetvel: {
      kaliforniya: 'Kaliforniya',
      baraj: 'Baraj',
      kesit: 'Kesit',
      temel: 'Temel',
      sensorler: 'Sensörler',
      depremler: 'Depremler',
      frekans: 'Frekans',
      mikrotremor: 'Mikrotremor',
      kaynaklar: 'Kaynaklar',
    },
    katmanlar: {
      baslik: 'Katmanlar',
      barajlar: 'Barajlar',
      cesmd: 'CESMD kaydı olanlar',
      faylar: 'Faylar',
    },
    panel: {
      kapat: 'Kapat',
      yukseklik: 'Yükseklik, topuktan krete (DSOD/NID)',
      yapisalYukseklik: 'Temelden yükseklik (NID)',
      kretUzunlugu: 'Kret uzunluğu',
      hacim: 'Hacim',
      yil: 'Yapım yılı',
      tur: 'Tür',
      sahip: 'Sahip',
      county: 'İlçe (county)',
      mansapTehlike: 'Mansap tehlikesi',
      cesmdKayit: 'CESMD kayıt sayısı',
      enBuyukPga: 'En büyük PGA (CESMD, yapı)',
      enBuyukPgaDeprem: 'Deprem',
      pgaUyari: 'Yapıdaki en büyük bileşen; bazı kayıtlarda düşey. Kret/zemin oranı değildir.',
      enYakinFay: 'En yakın fay (GEM)',
      fayUzaklik: 'Uzaklık',
      fayNot: 'Fay çizgisine uzaklık, gösterge niteliğinde.',
      sfSahip: 'San Francisco’nun barajı',
      kaynak: 'Kaynak',
      veriYok: 'veri yok',
      konum: 'Konum',
    },
    birim: { m: 'm', km: 'km', hm3: 'hm³', g: 'g', hz: 'Hz', ms: 'm/s' },
    brionesIn: 'Briones’e in',
    gez: {
      ac: 'Haritayı gez',
      kapat: 'Anlatıya dön',
      yakin: 'Yakınlaştır',
      uzak: 'Uzaklaştır',
      sifirla: 'Sıfırla',
      ipucuFare: 'Sürükle: kaydır · Sağ tık ya da Shift + sürükle: döndür · Tekerlek: yakınlaş',
      ipucuDokunma: 'Tek parmak: kaydır · İki parmak: yakınlaş',
    },
    ipucu: {
      deprem: 'Deprem',
      tarih: 'Tarih (UTC)',
      buyukluk: 'Büyüklük (CESMD)',
      episantr: 'Episantr uzaklığı',
      derinlik: 'Odak derinliği',
      kanal: 'Kanal',
      pgaZemin: 'Zemin PGA (CESMD)',
      pgaYapi: 'Yapı PGA (CESMD)',
      makalede: 'Ilgac vd. 2025, Tablo 2',
      makaledeYok: 'Makalede yok, yalnız CESMD',
      sensor: 'İvmeölçer',
      kanallar: 'Kanallar',
      dusey: 'düşey',
      konumYaklasik: 'Konum yaklaşık (aynı yerdeki USC noktası)',
      usc: 'Mikrotremor noktası',
      kot: 'Başlangıç kotu',
      uscTarih: '2 Haziran 2024',
      sondaj: 'Sondaj',
      sondajNot: '2015, OYO suspension logging',
      istasyon: 'CESMD istasyonu 58183',
    },
    etiket: {
      yaklasik: 'yaklaşık',
      temsili: 'temsilî',
      temsiliNot: 'Temsilî, simülasyon değil',
      sekildenCizildi: 'Şekil 2a esas alınarak çizildi, yaklaşık',
    },
    sekil: 'Şekil',
    sekilAc: 'Şekli büyüt',
    kaynakSatiri: {
      ca: 'Barajlar: DSOD (1 Ekim 2025 verisi), NID · Kayıtlar: CESMD · Faylar: GEM, CC BY-SA 4.0 · Arazi: USGS 3DEP · Sınır: Natural Earth',
      briones: 'Arazi ve görüntü: USGS 3DEP, USGS National Map (kamu malı) · Kret çizgisi: © OpenStreetMap katkıcıları, ODbL',
      makale: 'Ilgac vd. (2025), Soils and Foundations 65(4), 101664 · CC BY-NC-ND 4.0',
    },
  },
  en: {
    siteAdi: 'Briones',
    sayfa: {
      baslik: 'Briones Dam: how an earthfill dam sways',
      aciklama: 'A 3D map of California’s 1,536 dams and the story of Briones Dam: section, foundation, CSMIP accelerometers, earthquakes and natural frequency (Ilgac et al. 2025).',
    },
    acilis: {
      baslik: 'A 78-metre earthfill dam sways about once a second when the ground shakes.',
      alt: 'A close look, through earthquake records, at Briones, one of California’s 1,536 dams.',
      kaynak: 'Maximum height 78 m, mid-crest f<sub>0</sub> ≈ 1 Hz (Ilgac et al. 2025)',
      kaydir: 'Scroll',
    },
    ayrinti: { sekil: 'Figure and notes', not: 'Notes', kaynakca: 'References' },
    salinim: { yazi: 'f₀ ≈ 1 Hz', not: 'One wave passes each second. Illustrative, not a recording.' },
    kapanis: {
      soz: 'About 1 Hz.<br>A dam’s rhythm, read from the earthquakes it recorded.',
      not: 'An independent thesis side project.',
      basa: 'Back to the top',
      makale: 'Open the paper',
    },
    altbaslik: 'Vibration of an earthfill dam',
    atla: 'Skip to content',
    dil: 'TR',
    dilEtiket: 'Türkçeye geç',
    animasyon: 'Animations',
    kapat: 'Close',
    yukleniyor: 'Loading terrain',
    veriHatasi: 'Data could not be loaded. Try reloading the page.',
    webglYok: 'WebGL is not available in this browser, so the 3D scene could not start. The text and figures are still readable.',
    kaydir: 'Scroll to continue',
    cetvelEtiket: 'Chapters',
    cetvel: {
      kaliforniya: 'California',
      baraj: 'Dam',
      kesit: 'Section',
      temel: 'Foundation',
      sensorler: 'Sensors',
      depremler: 'Earthquakes',
      frekans: 'Frequency',
      mikrotremor: 'Microtremor',
      kaynaklar: 'Sources',
    },
    katmanlar: {
      baslik: 'Layers',
      barajlar: 'Dams',
      cesmd: 'With CESMD records',
      faylar: 'Faults',
    },
    panel: {
      kapat: 'Close',
      yukseklik: 'Height, toe to crest (DSOD/NID)',
      yapisalYukseklik: 'Structural height (NID)',
      kretUzunlugu: 'Crest length',
      hacim: 'Storage',
      yil: 'Year completed',
      tur: 'Type',
      sahip: 'Owner',
      county: 'County',
      mansapTehlike: 'Downstream hazard',
      cesmdKayit: 'CESMD records',
      enBuyukPga: 'Largest PGA (CESMD, structure)',
      enBuyukPgaDeprem: 'Earthquake',
      pgaUyari: 'Largest component on the structure; vertical in some records. Not a crest-to-ground ratio.',
      enYakinFay: 'Nearest fault (GEM)',
      fayUzaklik: 'Distance',
      fayNot: 'Distance to the fault trace, indicative only.',
      sfSahip: 'San Francisco’s dam',
      kaynak: 'Source',
      veriYok: 'no data',
      konum: 'Location',
    },
    birim: { m: 'm', km: 'km', hm3: 'hm³', g: 'g', hz: 'Hz', ms: 'm/s' },
    brionesIn: 'Go to Briones',
    gez: {
      ac: 'Explore the map',
      kapat: 'Back to the story',
      yakin: 'Zoom in',
      uzak: 'Zoom out',
      sifirla: 'Reset',
      ipucuFare: 'Drag: pan · Right-drag or Shift + drag: rotate · Wheel: zoom',
      ipucuDokunma: 'One finger: pan · Two fingers: zoom',
    },
    ipucu: {
      deprem: 'Earthquake',
      tarih: 'Date (UTC)',
      buyukluk: 'Magnitude (CESMD)',
      episantr: 'Epicentral distance',
      derinlik: 'Focal depth',
      kanal: 'Channel',
      pgaZemin: 'Ground PGA (CESMD)',
      pgaYapi: 'Structure PGA (CESMD)',
      makalede: 'Ilgac et al. 2025, Table 2',
      makaledeYok: 'Not in the paper, CESMD only',
      sensor: 'Accelerometer',
      kanallar: 'Channels',
      dusey: 'vertical',
      konumYaklasik: 'Approximate location (co-located USC point)',
      usc: 'Microtremor point',
      kot: 'Starting elevation',
      uscTarih: '2 June 2024',
      sondaj: 'Boring',
      sondajNot: '2015, OYO suspension logging',
      istasyon: 'CESMD station 58183',
    },
    etiket: {
      yaklasik: 'approximate',
      temsili: 'illustrative',
      temsiliNot: 'Illustrative, not a simulation',
      sekildenCizildi: 'Drawn from Fig. 2a, approximate',
    },
    sekil: 'Fig.',
    sekilAc: 'Enlarge figure',
    kaynakSatiri: {
      ca: 'Dams: DSOD (data as of 1 October 2025), NID · Records: CESMD · Faults: GEM, CC BY-SA 4.0 · Terrain: USGS 3DEP · Border: Natural Earth',
      briones: 'Terrain and imagery: USGS 3DEP, USGS National Map (public domain) · Crest line: © OpenStreetMap contributors, ODbL',
      makale: 'Ilgac et al. (2025), Soils and Foundations 65(4), 101664 · CC BY-NC-ND 4.0',
    },
  },
};

// barajlar.json'daki Türkçe değerlerin İngilizcesi (kaynak terimler: DSOD/NID kod tabloları, olustur.py).
export const sozluk = {
  tur: {
    'toprak dolgu': 'earth',
    'toprak-kaya dolgu': 'earth and rock',
    'kaya dolgu': 'rockfill',
    'hidrolik dolgu': 'hydraulic fill',
    'beton ağırlık': 'gravity',
    'beton': 'concrete',
    'SSB (silindirle sıkıştırılmış beton)': 'roller-compacted concrete',
    'kemer': 'arch',
    'kemer (değişken yarıçap)': 'variable-radius arch',
    'kemer (sabit yarıçap)': 'constant-radius arch',
    'çoklu kemer': 'multiple arch',
    'döşeme-payanda': 'slab and buttress',
    'payandalı': 'buttress',
    'kapak-payanda (flashboard)': 'flashboard and buttress',
    'betonarme tank': 'reinforced concrete tank',
    'şişirilebilir': 'inflatable',
    'kafes duvar (crib)': 'crib wall',
    'ahşap sandık': 'timber crib',
    'kâgir': 'masonry',
    'taş': 'stone',
    'diğer': 'other',
  },
  tehlike: {
    'çok yüksek': 'extremely high',
    'yüksek': 'high',
    'önemli': 'significant',
    'düşük': 'low',
    'belirsiz': 'undetermined',
  },
  genel: { evet: 'yes' },
};
