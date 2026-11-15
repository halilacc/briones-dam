"""Sitenin verisini üretir: site/public/data/*.

Kaynaklar (hepsi ../veri, ../briones ya da kamu servisleri):
- barajlar.json   ← veri/california_barajlar.csv (DSOD + NID, olustur.py çıktısı)
- faylar.json     ← veri/ham/gem_active_faults_harmonized.geojson (GEM, Kaliforniya kutusu)
- sinir.json      ← Natural Earth 50m eyalet sınırları (kamu malı), yalnız Kaliforniya
- depremler.json  ← veri/ham/cesmd_baraj_kayitlari.json, istasyon 58183 (19 deprem)
- briones.json    ← OSM kret çizgisi, makaledeki koordinatlar (Şekil 1, metin, Tablo 3)
- dem_*.bin       ← USGS 3DEP (kamu malı), Int16 little-endian, ölçek arazi.json'da
- goruntu_briones.jpg ← USGS National Map ImageryOnly (kamu malı)

Ham indirmeler ../veri/ham/site/ altına önbelleğe alınır; varsa yeniden indirilmez.
Çalıştırma: python site/tools/veri_hazirla.py  (proje kökünden ya da herhangi bir yerden)
"""
import csv, io, json, math, os, urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

KOK = Path(__file__).resolve().parents[2]
CIKTI = KOK / 'site' / 'public' / 'data'
HAM = KOK / 'veri' / 'ham' / 'site'
CIKTI.mkdir(parents=True, exist_ok=True)
HAM.mkdir(parents=True, exist_ok=True)

# Kutular: (batı, güney, doğu, kuzey), derece
KUTU_CA = (-124.6, 32.4, -113.9, 42.1)
KUTU_BOLGE = (-122.65, 37.55, -121.75, 38.30)      # Briones çevresi, ~80 km: depremler
KUTU_BRIONES = (-122.2255, 37.8990, -122.1915, 37.9260)  # ~3 km: baraj, rezervuar, yaslanmalar


def indir(url, ad):
    yol = HAM / ad
    if not yol.exists():
        print('indiriliyor', ad)
        istek = urllib.request.Request(url, headers={'User-Agent': 'briones-baraj-tez/1.0'})
        with urllib.request.urlopen(istek, timeout=180) as y:
            yol.write_bytes(y.read())
    return yol


def okyanus(z, yok):
    """Kenardan başlayıp ≤ 1 m ya da NoData hücrelerden ilerleyen taşma dolgusu = deniz.
    3DEP kaba çözünürlükte denizde 0, NoData ve tek tük sahte değerler (8849, -487) karıştırıyor.
    Death Valley ve Salton denize bağlı olmadığı için kara kalır."""
    from collections import deque
    h, w = z.shape
    alcak = yok | (np.nan_to_num(z, nan=0) <= 1) | (np.abs(np.nan_to_num(z)) > 5000)
    deniz = np.zeros_like(alcak)
    q = deque((i, j) for i in range(h) for j in (0, w - 1) if alcak[i, j])
    q.extend((i, j) for j in range(w) for i in (0, h - 1) if alcak[i, j])
    for i, j in q:
        deniz[i, j] = True
    while q:
        i, j = q.popleft()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < h and 0 <= b < w and alcak[a, b] and not deniz[a, b]:
                deniz[a, b] = True
                q.append((a, b))
    # Denizdeki tek tük sahte kara hücreleri: 8 komşusunun en az 6'sı deniz olan kara → deniz
    for _ in range(4):
        p = np.pad(deniz, 1, constant_values=True)
        komsu = sum(p[1 + di:h + 1 + di, 1 + dj:w + 1 + dj].astype(int)
                    for di in (-1, 0, 1) for dj in (-1, 0, 1) if di or dj)
        deniz |= komsu >= 6
    return deniz


def dem(kutu, w, h, ad, olcek, deniz_temizle=False, su=None):
    """3DEP'ten EPSG:4326 ızgarasında yükseklik; Int16 = metre / olcek."""
    b = ','.join(map(str, kutu))
    url = ('https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage'
           f'?bbox={b}&bboxSR=4326&imageSR=4326&size={w},{h}&format=tiff&pixelType=F32'
           '&interpolation=RSP_BilinearInterpolation&noDataInterpretation=esriNoDataMatchAny&f=image')
    z = np.asarray(Image.open(indir(url, f'{ad}.tif')), dtype=np.float32)
    assert z.shape == (h, w), z.shape
    yok = ~np.isfinite(z) | (z < -500) | (z > 9000)  # 3DEP denizde NoData verir
    if deniz_temizle:
        yok |= okyanus(z, yok)
    if su is not None:
        # Rezervuar: lidar iki ayrı tarihte düz su yüzeyi vermiş (174,5 m ve 153,25 m). İkisi de su; arazi
        # su düzleminin biraz altına indirilir, sitede su tek düzlem olarak 'su_kotu_m'de çizilir.
        maske = (np.abs(z - su[0]) < 0.12) | (np.abs(z - su[1]) < 0.06)
        z = np.where(maske, su[0] - 2.5, z)
        print(ad, 'su hücresi', int(maske.sum()))
    q = np.where(yok, -32768, np.clip(np.round(z / olcek), -32767, 32767)).astype('<i2')
    (CIKTI / f'dem_{ad}.bin').write_bytes(q.tobytes())
    gecerli = z[~yok]
    print(ad, w, h, 'min', gecerli.min().round(1), 'max', gecerli.max().round(1), 'nodata', int(yok.sum()))
    return {'dosya': f'data/dem_{ad}.bin', 'w': w, 'h': h, 'kutu': kutu, 'olcek': olcek, 'nodata': -32768,
            'min': round(float(gecerli.min()), 1), 'max': round(float(gecerli.max()), 1),
            'not': 'Satır 0 = kuzey kenarı, sütun 0 = batı kenarı; yükseklik_m = değer × olcek'}


def goruntu(kutu, w, h, ad):
    b = ','.join(map(str, kutu))
    url = ('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export'
           f'?bbox={b}&bboxSR=4326&imageSR=4326&size={w},{h}&format=jpg&f=image')
    im = Image.open(indir(url, f'{ad}.jpg')).convert('RGB')
    assert im.size == (w, h), im.size
    assert np.asarray(im).std() > 10, 'görüntü boş görünüyor'
    im.save(CIKTI / f'{ad}.jpg', quality=84, optimize=True, progressive=True)
    return {'dosya': f'data/{ad}.jpg', 'w': w, 'h': h, 'kutu': kutu}


def sayi(s):
    try:
        return float(s)
    except (TypeError, ValueError):
        return None


def barajlar():
    alanlar = ['id', 'ad', 'lat', 'lon', 'yukseklik_m', 'yapisal_yukseklik_m', 'kret_uzunlugu_m', 'hacim_hm3',
               'yil', 'tur', 'sahip', 'county', 'mansap_tehlike', 'cesmd_kayit', 'en_buyuk_pga_g',
               'en_buyuk_pga_deprem', 'en_yakin_fay', 'en_yakin_fay_km', 'sf_sahip', 'kaynak']
    sayisal = {'lat', 'lon', 'yukseklik_m', 'yapisal_yukseklik_m', 'kret_uzunlugu_m', 'hacim_hm3', 'yil',
               'cesmd_kayit', 'en_buyuk_pga_g', 'en_yakin_fay_km'}
    satirlar = []
    with open(KOK / 'veri' / 'california_barajlar.csv', encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            if not r['lat'] or not r['lon']:
                continue
            satirlar.append([sayi(r[a]) if a in sayisal else (r[a] or None) for a in alanlar])
    json.dump({'alanlar': alanlar, 'satirlar': satirlar,
               'kaynak': 'DSOD (1 Ekim 2025 verisi) + NID; CESMD kayıt sayısı ve en büyük PGA (yapı/zemin) CESMD; '
                         'yükseklik DSOD/NID topuktan krete (Türkiye listesindeki temelden yükseklik DEĞİL)'},
              open(CIKTI / 'barajlar.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('barajlar', len(satirlar))


def kutuda(x, y, k, pay=0.3):
    return k[0] - pay <= x <= k[2] + pay and k[1] - pay <= y <= k[3] + pay


def faylar():
    g = json.load(open(KOK / 'veri' / 'ham' / 'gem_active_faults_harmonized.geojson', encoding='utf-8'))
    cikti = []
    for f in g['features']:
        geo = f['geometry']
        hatlar = geo['coordinates'] if geo['type'] == 'MultiLineString' else [geo['coordinates']]
        for h in hatlar:
            if not any(kutuda(x, y, KUTU_CA) for x, y, *_ in h):
                continue
            p = f['properties']
            cikti.append({'ad': p.get('name'), 'tip': p.get('slip_type'),
                          'c': [[round(x, 4), round(y, 4)] for x, y, *_ in h]})
    json.dump({'kaynak': 'GEM Global Active Faults (harmonized), Styron & Pagani 2020, CC BY-SA 4.0',
               'faylar': cikti}, open(CIKTI / 'faylar.json', 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    print('faylar', len(cikti), 'hat')


def sinir():
    yol = indir('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
                'ne_50m_admin_1_states_provinces.geojson', 'ne_50m_states.geojson')
    g = json.load(open(yol, encoding='utf-8'))
    ca = next(f for f in g['features'] if f['properties'].get('postal') == 'CA'
              and f['properties'].get('iso_a2') == 'US')
    geo = ca['geometry']
    poligonlar = geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]
    halkalar = [[[round(x, 4), round(y, 4)] for x, y in p[0]] for p in poligonlar]
    json.dump({'kaynak': 'Natural Earth 1:50m (kamu malı)', 'halkalar': halkalar},
              open(CIKTI / 'sinir.json', 'w', encoding='utf-8'), separators=(',', ':'))
    print('sinir', len(halkalar), 'halka', sum(map(len, halkalar)), 'nokta')


# Makale Tablo 2: yerel saat (PST = UTC−8, PDT = UTC−7) ve Mw
TABLO2 = [('2006-12-20 19:12', -8, 3.6), ('2007-07-20 04:42', -7, 4.2), ('2014-08-24 03:20', -7, 6.0),
          ('2015-08-17 06:49', -7, 4.0), ('2007-03-01 20:40', -8, 4.1), ('2011-08-23 23:36', -7, 3.5),
          ('2011-10-20 14:41', -7, 4.0), ('2011-10-20 20:16', -7, 3.8), ('2011-10-27 05:36', -7, 3.5),
          ('2012-03-05 05:33', -8, 3.9), ('2003-09-04 18:39', -7, 3.8), ('2018-01-04 02:39', -8, 4.4),
          ('2006-12-22 22:49', -8, 3.5), ('2006-12-23 09:21', -8, 3.3), ('2019-10-14 22:33', -7, 4.5),
          ('2021-06-28 18:29', -7, 3.9)]


def tablo2_mw(zaman_utc):
    from datetime import datetime, timedelta
    t = datetime.strptime(zaman_utc[:16], '%Y-%m-%d %H:%M')
    for yerel, fark, mw in TABLO2:
        if abs(datetime.strptime(yerel, '%Y-%m-%d %H:%M') - timedelta(hours=fark) - t) <= timedelta(minutes=2):
            return mw
    return None


def depremler():
    d = json.load(open(KOK / 'veri' / 'ham' / 'cesmd_baraj_kayitlari.json', encoding='utf-8'))
    cikti = []
    for e in d['results']['events']:
        st = next((s for s in e['stations'] if s['code'] == '58183'), None)
        if not st:
            continue
        r = st['record']
        yil = int(e['time'][:4])
        cikti.append({'id': e['id'], 'ad': e['title'], 'zaman_utc': e['time'], 'M': e['mag'], 'M_tip': e['magType'],
                      'lat': e['latitude'], 'lon': e['longitude'], 'derinlik_km': e['depth'],
                      'episantr_km': r['epidist'], 'pga_zemin_g': r['pgav2'] or r['pgav1'] or None,
                      'pga_yapi_g': r['pga_str'],
                      # Makalenin Tablo 2'si 2003–2021 arasındaki 16 depremi kullanır (1984 ve 2025 yok)
                      'makalede': 2003 <= yil <= 2021, 'Mw_tablo2': tablo2_mw(e['time'])})
    cikti.sort(key=lambda x: x['zaman_utc'])
    assert sum(x['makalede'] for x in cikti) == 16, 'Tablo 2 ile 16 deprem eşleşmeli'
    assert all((x['Mw_tablo2'] is not None) == x['makalede'] for x in cikti), \
        [(x['zaman_utc'], x['Mw_tablo2']) for x in cikti]
    json.dump({'kaynak': 'CESMD istasyon CE58183 kayıt özetleri (strongmotioncenter.org wserv). '
                         'pga_yapi_g CESMD pga_str: bazı depremlerde düşey bileşen (NOTLAR.md Adım 3); '
                         'kret/zemin oranı olarak kullanılmaz.',
               'depremler': cikti}, open(CIKTI / 'depremler.json', 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print('depremler', len(cikti))


def briones():
    osm = json.load(open(KOK / 'briones' / 'ham' / 'osm_baraj.json', encoding='utf-8'))
    kret = next(w for w in osm['elements'] if w.get('tags', {}).get('ref:US:NID') == 'CA00172')
    veri = {
        'kret_osm': {'kaynak': 'OpenStreetMap way 663024587 (ODbL), NID CA00172 etiketli; çizgi kretten uzun olabilir',
                     'c': [[p['lon'], p['lat']] for p in kret['geometry']]},
        'sensorler': {
            'kaynak': 'Ilgac vd. 2025, Şekil 1 ve metin. Loc1 koordinatı Şekil 1 başlığından. Loc2 ve Loc3 için '
                      'makalede koordinat yok: Şekil 6\'da USC4 ve USC3 ile aynı yerde çizildikleri için o '
                      'noktaların koordinatı kullanıldı (yaklaşık). Şekil 6\'da Loc2/Loc3 etiketleri yer '
                      'değiştirmiş; Şekil 1, metin ve CESMD yerleşimi Loc2 = kret ortası.',
            'noktalar': [
                {'id': 'loc1', 'ad': 'Loc 1 · sol yaslanma', 'kanallar': [1, 2, 3], 'lat': 37.9107967, 'lon': -122.2054301,
                 # CESMD V2 başlıkları: 2014'ten sonra K1 = 360°, K3 = 90°; önce K1 = 31°, K3 = 121°.
                 # Şekil 1 okları 1'i doğuya, 3'ü kuzeye çiziyor: CESMD'yle ters, CESMD esas.
                 'yonler': {'1': 'yatay, 360° (2014 öncesi 31°)', '2': 'düşey', '3': 'yatay, 90° (2014 öncesi 121°)'},
                 'yonler_en': {'1': 'horizontal, 360° (31° before 2014)', '2': 'vertical', '3': 'horizontal, 90° (121° before 2014)'},
                 'azimut': {'1': 360, '3': 90},
                 'yon_notu': 'Yönler CESMD kayıt başlıklarından (2014 sonrası). Şekil 1 kanal 1 ve 3 oklarını ters çiziyor.',
                 'yon_notu_en': 'Orientations from the CESMD record headers (after 2014). Fig. 1 draws the arrows of channels 1 and 3 the other way round.',
                 'yaklasik': False},
                {'id': 'loc2', 'ad': 'Loc 2 · kret ortası', 'kanallar': [4, 5, 6], 'lat': 37.913282, 'lon': -122.208735,
                 'yonler': {'4': 'yatay, 218° (enine, akış yönü)', '5': 'düşey', '6': 'yatay, kret boyunca'},
                 'yonler_en': {'4': 'horizontal, 218° (transverse, upstream–downstream)', '5': 'vertical', '6': 'horizontal, along the crest'},
                 'azimut': {'4': 218, '6': 308},
                 'yaklasik': True},
                {'id': 'loc3', 'ad': 'Loc 3 · sol kret', 'kanallar': [7, 8, 9], 'lat': 37.911997, 'lon': -122.206993,
                 'yonler': {'7': 'yatay, 228° (enine)', '8': 'düşey', '9': 'yatay, kret boyunca'},
                 'yonler_en': {'7': 'horizontal, 228° (transverse)', '8': 'vertical', '9': 'horizontal, along the crest'},
                 'azimut': {'7': 228, '9': 318},
                 'yaklasik': True},
            ]},
        'sondajlar': {'kaynak': 'Ilgac vd. 2025, metin (2015, OYO suspension logging)',
                      'noktalar': [{'id': 'DH-1', 'lat': 37.91106, 'lon': -122.20387},
                                   {'id': 'DH-2', 'lat': 37.91085, 'lon': -122.20474}]},
        'mikrotremor': {'kaynak': 'Ilgac vd. 2025, Tablo 3 (2 Haziran 2024)',
                        'noktalar': [
                            {'id': 'USC1', 'kot_m': 196.6, 'lat': 37.910610, 'lon': -122.205323},
                            {'id': 'USC2', 'kot_m': 194.5, 'lat': 37.911188, 'lon': -122.205865},
                            {'id': 'USC3', 'kot_m': 186.5, 'lat': 37.911997, 'lon': -122.206993},
                            {'id': 'USC4', 'kot_m': 191.6, 'lat': 37.913282, 'lon': -122.208735},
                            {'id': 'USC5', 'kot_m': 192.6, 'lat': 37.914198, 'lon': -122.210447},
                            {'id': 'USC6', 'kot_m': 132.1, 'lat': 37.911954, 'lon': -122.210576},
                            {'id': 'USC7', 'kot_m': 106.4, 'lat': 37.910830, 'lon': -122.211208}]},
        'cesmd_istasyon': {'lat': 37.9135, 'lon': -122.2092, 'kot_m': 189,
                           'kaynak': 'CESMD CE58183 (makalede de aynı koordinat)'},
    }
    json.dump(veri, open(CIKTI / 'briones.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('briones tamam')


if __name__ == '__main__':
    barajlar()
    faylar()
    sinir()
    depremler()
    briones()
    arazi = {
        'ca': dem(KUTU_CA, 1024, 928, 'ca', 1.0, deniz_temizle=True),
        'bolge': dem(KUTU_BOLGE, 512, 512, 'bolge', 0.25, deniz_temizle=True),
        'briones': dict(dem(KUTU_BRIONES, 1024, 1024, 'briones', 0.05, su=(174.5, 153.25)),
                        su_kotu_m=174.5,
                        su_notu='Lidar tarihindeki rezervuar yüzeyi (3DEP). Makalede normal en yüksek su '
                                'seviyesi 176 m (Şekil 2a), kret 180 m.'),
        'goruntu_briones': goruntu(KUTU_BRIONES, 2048, 2048, 'goruntu_briones'),
        'kaynak': 'USGS 3DEP (yükseklik) ve USGS National Map ImageryOnly (görüntü), kamu malı. '
                  'Izgaralar EPSG:4326, enlem/boylamda doğrusal.',
    }
    json.dump(arazi, open(CIKTI / 'arazi.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    toplam = sum(p.stat().st_size for p in CIKTI.iterdir())
    print('toplam', round(toplam / 1e6, 2), 'MB')
