// DOM: bölüm kartları, bölüm cetveli, üst çubuk, ipucu, bilgi paneli, şekil kutusu, dil ve animasyon anahtarı.
import { chapters } from '../chapters.js';
import { bolumler, arayuz, kaynakca, sozluk } from '../content/bolumler.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function createUi(opts) {
  let lang = opts.lang;
  let reduced = opts.reduced;
  const layers = { barajlar: true, cesmd: true, faylar: true };
  const main = $('#bolumler');
  const rail = $('#cetvel');
  const tip = $('#ipucu');
  const panel = $('#panel');
  const box = $('#sekil-kutu');
  const get = (o, k) => k.split('.').reduce((a, x) => a?.[x], o);
  const t = (k) => get(arayuz[lang], k) ?? get(arayuz.tr, k) ?? k;
  const nf = (v, d = 1) => (v == null || Number.isNaN(v) ? '–'
    : new Intl.NumberFormat(lang === 'tr' ? 'tr-TR' : 'en-US', { maximumFractionDigits: d }).format(v));
  const api = { sections: [] };
  let current = -1;

  // ── Bölümler ──
  function render(next) {
    lang = next;
    document.documentElement.lang = lang;
    for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
    for (const el of document.querySelectorAll('[data-ta]')) el.setAttribute('aria-label', t(el.dataset.ta));
    const dil = $('#dil');
    dil.textContent = lang === 'tr' ? 'EN' : 'TR';
    dil.lang = lang === 'tr' ? 'en' : 'tr';
    dil.setAttribute('aria-label', lang === 'tr' ? 'Switch to English' : 'Türkçeye geç');
    rail.setAttribute('aria-label', t('cetvelEtiket'));

    document.title = t('sayfa.baslik');
    document.querySelector('meta[name="description"]').content = t('sayfa.aciklama');

    main.innerHTML = chapters.map((c, i) => card(c, i)).join('');
    api.sections = Array.from(main.children);
    rail.innerHTML = `<ol>${chapters.map((c) => `<li><a href="#${c.id}"><span>${esc(t(`cetvel.${c.id}`))}</span></a></li>`).join('')}</ol>`;
    current = -1;
    $('#gezinti-katman').innerHTML = katmanlar();
    $('#salinim-yazi').innerHTML = t('salinim.yazi');
    $('#salinim-not').textContent = t('salinim.not');

    // Kart yüksekliği: ekrandan uzun kart önce sayfayla kayar, sonuna gelince yapışır (iç kaydırma yok)
    kartOlcu.disconnect();
    gelis.disconnect();
    for (const k of main.querySelectorAll('.kart')) { kartOlcu.observe(k); gelis.observe(k); }
  }

  const kartOlcu = new ResizeObserver((girdiler) => {
    for (const g of girdiler) g.target.style.setProperty('--kart-h', `${Math.ceil(g.target.offsetHeight)}px`);
  });
  const gelis = new IntersectionObserver((girdiler) => {
    for (const g of girdiler) if (g.isIntersecting) { g.target.classList.add('gel'); gelis.unobserve(g.target); }
  }, { rootMargin: '0px 0px -10% 0px' });

  function acilis() {
    const kelimeler = t('acilis.baslik').split(' ')
      .map((k, i) => `<span class="acilis__k"><span style="--i: ${i}">${esc(k)}</span></span>`).join(' ');
    return `
      <header class="acilis">
        <h1>${kelimeler}</h1>
        <p class="acilis__alt">${esc(t('acilis.alt'))}</p>
        <p class="acilis__kaynak">${t('acilis.kaynak')}</p>
        <p class="acilis__kaydir" aria-hidden="true">${esc(t('acilis.kaydir'))}</p>
      </header>`;
  }

  function kapanis() {
    const url = kaynakca[0]?.url;
    return `
      <div class="kapanis">
        <p class="kapanis__soz">${t('kapanis.soz')}</p>
        <p class="kapanis__not">${esc(t('kapanis.not'))}</p>
        <div class="kapanis__dugmeler">
          <button class="dugme dugme--ana" type="button" data-basa>${esc(t('kapanis.basa'))}</button>
          ${url ? `<a class="dugme" href="${esc(url)}" rel="noopener" target="_blank">${esc(t('kapanis.makale'))}</a>` : ''}
        </div>
      </div>`;
  }

  function card(c, i) {
    const b = bolumler[c.id]?.[lang] ?? bolumler[c.id]?.tr ?? {};
    const H = 'h2';
    const olcumler = (b.olcumler ?? []).map((o) => `
      <div class="olcum"><dt>${o.etiket}</dt><dd>${o.deger}</dd>${o.kaynak ? `<small>${esc(o.kaynak)}</small>` : ''}</div>`).join('');
    const sekil = b.sekil ? `
      <figure class="sekil">
        <button type="button" data-sekil="${esc(b.sekil.src)}" data-altyazi="${esc(b.sekil.altyazi)}" data-alt="${esc(b.sekil.alt)}" aria-label="${esc(t('sekilAc'))}">
          <img src="${esc(b.sekil.src)}" alt="${esc(b.sekil.alt)}" loading="lazy" decoding="async" />
        </button>
        <figcaption>${b.sekil.altyazi}</figcaption>
      </figure>` : '';
    const katman = c.id === 'kaliforniya' ? `${katmanlar()}
      <button class="dugme dugme--ana gez-ac" type="button" data-gez="ac">${esc(t('gez.ac'))}</button>` : '';
    const kaynak = c.id === 'kaynaklar' ? `
      <ol class="kaynakca">${kaynakca.map((k) => `<li>${esc(k.tam)}${k.url ? ` <a href="${esc(k.url)}" rel="noopener" target="_blank">${esc(k.url.replace(/^https?:\/\//, ''))}</a>` : ''}</li>`).join('')}</ol>` : '';
    const not = b.not ? `<p class="not">${b.not}</p>` : '';
    const ayrinti = sekil || not || kaynak ? `
        <details class="ayrinti"${innerWidth >= 768 && innerHeight >= 1000 ? ' open' : ''}>
          <summary>${esc(t(kaynak ? 'ayrinti.kaynakca' : sekil ? 'ayrinti.sekil' : 'ayrinti.not'))}</summary>
          ${sekil}${not}${kaynak}
        </details>` : '';
    return `
    <section class="bolum" id="${c.id}" style="--w: ${c.weight}" aria-labelledby="${c.id}-baslik">
      ${i === 0 ? acilis() : ''}
      <article class="kart">
        <${H} id="${c.id}-baslik">${b.baslik ?? c.id}</${H}>
        ${(b.giris ?? []).map((p) => `<p>${p}</p>`).join('')}
        ${katman}
        ${olcumler ? `<dl class="olcumler">${olcumler}</dl>` : ''}
        ${ayrinti}
      </article>
      ${c.id === 'kaynaklar' ? kapanis() : ''}
    </section>`;
  }

  // Katman düğmeleri iki yerde: Kaliforniya kartı ve serbest gezinme çubuğu; durum ortak
  const katmanlar = () => `
      <div class="katmanlar" role="group" aria-label="${esc(t('katmanlar.baslik'))}">
        <button class="dugme dugme--kucuk" type="button" data-katman="barajlar" aria-pressed="${layers.barajlar}" style="--k: var(--color-gold-deep)">${esc(t('katmanlar.barajlar'))}</button>
        <button class="dugme dugme--kucuk" type="button" data-katman="cesmd" aria-pressed="${layers.cesmd}" style="--k: var(--color-accent)">${esc(t('katmanlar.cesmd'))}</button>
        <button class="dugme dugme--kucuk" type="button" data-katman="faylar" aria-pressed="${layers.faylar}" style="--k: var(--color-signal)">${esc(t('katmanlar.faylar'))}</button>
      </div>`;
  document.addEventListener('click', (e) => {
    const k = e.target.closest('[data-katman]')?.dataset.katman;
    if (!k) return;
    layers[k] = !layers[k];
    for (const b of document.querySelectorAll(`[data-katman="${k}"]`)) b.setAttribute('aria-pressed', String(layers[k]));
    opts.onLayers({ ...layers });
  });

  main.addEventListener('click', (e) => {
    if (e.target.closest('[data-basa]')) { opts.goTo(0); return; }
    const b = e.target.closest('[data-sekil]');
    if (!b) return;
    box.querySelector('img').src = b.dataset.sekil;
    box.querySelector('img').alt = b.dataset.alt;
    box.querySelector('figcaption').innerHTML = b.dataset.altyazi;
    box.showModal();
  });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  // Serbest gezinme düğmeleri: karttaki "Haritayı gez" ve alttaki çubuk
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-gez]');
    if (g) opts.onRoam(g.dataset.gez);
  });

  rail.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    opts.goTo(chapters.findIndex((c) => c.id === a.getAttribute('href').slice(1)));
  });
  $('.ust__ad').addEventListener('click', (e) => { e.preventDefault(); opts.goTo(0); });

  $('#dil').addEventListener('click', () => {
    render(lang === 'tr' ? 'en' : 'tr');
    showPanel(null);
    opts.onLang(lang);
  });
  const anim = $('#animasyon'); // anahtar: açık = animasyonlar oynar (reduced = false)
  anim.setAttribute('aria-checked', String(!reduced));
  anim.addEventListener('click', () => {
    reduced = !reduced;
    anim.setAttribute('aria-checked', String(!reduced));
    opts.onReduced(reduced);
  });

  // ── İlerleme ve etkin bölüm ──
  const bar = $('#ilerleme');
  const now = $('#ust-bolum');
  const salinim = $('#salinim');
  function progress(exact) {
    bar.style.setProperty('--p', (exact / (chapters.length - 1)).toFixed(4));
    const i = Math.min(Math.round(exact - 0.15), chapters.length - 1);
    if (i === current) return;
    current = i;
    rail.querySelectorAll('a').forEach((a, j) => (j === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
    now.textContent = i > 0 ? t(`cetvel.${chapters[i].id}`) : '';
    salinim.hidden = chapters[i]?.id !== 'frekans';
  }

  // ── İpucu (yalnız fare) ──
  function tooltip(hit, client) {
    if (!hit || !client) { tip.hidden = true; document.documentElement.classList.remove('secilebilir'); return; }
    tip.textContent = title(hit);
    tip.hidden = false;
    const x = Math.min(client[0] + 14, innerWidth - tip.offsetWidth - 8);
    const y = Math.min(client[1] + 16, innerHeight - tip.offsetHeight - 8);
    tip.style.setProperty('--x', `${x}px`);
    tip.style.setProperty('--y', `${y}px`);
    document.documentElement.classList.add('secilebilir');
  }

  function title(hit) {
    const d = hit.data ?? {};
    if (hit.kind === 'baraj') return d.ad;
    if (hit.kind === 'deprem') return `${d.ad?.replace(/ Earthquake of /, ', ')} · M${nf(d.M)}`;
    if (hit.kind === 'sensor') return d.ad ?? hit.id;
    return d.ad ?? d.id ?? hit.id;
  }

  // ── Bilgi paneli ──
  function row(k, v) { return v == null || v === '' ? '' : `<dt>${esc(t(k))}</dt><dd>${v}</dd>`; }
  function tr(dict, v) { return lang === 'en' && v != null ? (sozluk[dict]?.[v] ?? v) : v; }

  function showPanel(hit) {
    if (!hit) { panel.hidden = true; panel.innerHTML = ''; return; }
    const d = hit.data ?? {};
    let body = '';
    let sub = '';
    if (hit.kind === 'baraj') {
      sub = esc([tr('tur', d.tur), d.yil ? String(d.yil) : null].filter(Boolean).join(' · '));
      body = `<dl>
        ${row('panel.yukseklik', d.yukseklik_m != null ? `${nf(d.yukseklik_m)} m` : null)}
        ${row('panel.yapisalYukseklik', d.yapisal_yukseklik_m != null ? `${nf(d.yapisal_yukseklik_m)} m` : null)}
        ${row('panel.kretUzunlugu', d.kret_uzunlugu_m != null ? `${nf(d.kret_uzunlugu_m, 0)} m` : null)}
        ${row('panel.hacim', d.hacim_hm3 != null ? `${nf(d.hacim_hm3)} hm³` : null)}
        ${row('panel.sahip', esc(d.sahip))}
        ${row('panel.county', esc(d.county))}
        ${row('panel.mansapTehlike', esc(tr('tehlike', d.mansap_tehlike)))}
        ${row('panel.enYakinFay', d.en_yakin_fay ? `${esc(d.en_yakin_fay)} · ${nf(d.en_yakin_fay_km)} km` : null)}
        ${row('panel.cesmdKayit', d.cesmd_kayit ? nf(d.cesmd_kayit, 0) : null)}
        ${row('panel.enBuyukPga', d.en_buyuk_pga_g != null ? `${nf(d.en_buyuk_pga_g, 3)} g<br><small>${esc(d.en_buyuk_pga_deprem ?? '')}</small>` : null)}
        ${row('panel.kaynak', esc(d.kaynak))}
      </dl>
      ${d.en_buyuk_pga_g != null ? `<p class="not">${esc(t('panel.pgaUyari'))}</p>` : ''}
      ${hit.id === 'CA00172' ? `<button class="dugme dugme--ana" type="button" data-git="1">${esc(t('brionesIn'))}</button>` : ''}`;
    } else if (hit.kind === 'deprem') {
      sub = `${esc(d.zaman_utc)} UTC`;
      body = `<dl>
        ${row('ipucu.makalede', d.Mw_tablo2 != null ? `Mw ${nf(d.Mw_tablo2)}` : esc(t('ipucu.makaledeYok')))}
        ${row('ipucu.buyukluk', `${nf(d.M)} ${esc(d.M_tip ?? '')}`)}
        ${row('ipucu.derinlik', `${nf(d.derinlik_km)} km`)}
        ${row('ipucu.episantr', `${nf(d.episantr_km)} km`)}
      </dl>`;
    } else if (hit.kind === 'sensor') {
      sub = `${esc(t('ipucu.istasyon'))} · ${esc(t('ipucu.kanallar'))} ${(d.kanallar ?? []).join(', ')}`;
      const yon = (lang === 'en' && d.yonler_en) || d.yonler || {};
      body = `<dl>${Object.entries(yon).map(([k, v]) => row(`${t('ipucu.kanal')} ${k}`, esc(v))).join('')}</dl>
        ${d.yon_notu ? `<p class="not">${esc(lang === 'en' ? d.yon_notu_en : d.yon_notu)}</p>` : ''}
        ${d.yaklasik ? `<p class="not">${esc(t('ipucu.konumYaklasik'))}</p>` : ''}`;
    } else if (hit.kind === 'usc') {
      sub = esc(`${t('ipucu.usc')} · ${t('ipucu.uscTarih')}`);
      body = `<dl>${row('ipucu.kot', d.kot_m != null ? `${nf(d.kot_m)} m` : null)}${row('panel.konum', `${nf(d.lat, 5)}, ${nf(d.lon, 5)}`)}</dl>`;
    } else {
      sub = esc(hit.kind === 'sondaj' ? `${t('ipucu.sondaj')} · ${t('ipucu.sondajNot')}` : t(`ipucu.${hit.kind}`));
      body = d.lat != null ? `<dl>${row('panel.konum', `${nf(d.lat, 5)}, ${nf(d.lon, 5)}`)}</dl>` : '';
    }
    panel.innerHTML = `
      <div class="panel__ust"><h3>${esc(title(hit))}</h3>
        <button class="kapat" type="button" aria-label="${esc(t('kapat'))}">×</button></div>
      ${sub ? `<p class="panel__tur">${sub}</p>` : ''}${body}`;
    panel.hidden = false;
    panel.querySelector('.kapat').addEventListener('click', () => { showPanel(null); opts.onSelect(null); });
    panel.querySelector('[data-git]')?.addEventListener('click', () => { showPanel(null); opts.goTo(1); });
  }

  // ── Yükleme ve hata ──
  const loader = $('#yukleme');
  function loading(f) {
    loader.querySelector('i').style.setProperty('--y', f.toFixed(3));
    if (f >= 1) loader.classList.add('bitti');
  }
  function noWebgl() {
    loader.classList.add('bitti');
    if (document.querySelector('.webgl-yok')) return;
    const p = document.createElement('p');
    p.className = 'webgl-yok';
    p.textContent = t('webglYok');
    document.body.prepend(p);
  }

  const barHeight = () => $('.ust').offsetHeight;
  const cardRight = () => {
    const k = api.sections[Math.max(current, 0)]?.querySelector('.kart');
    return k ? k.getBoundingClientRect().right : 0;
  };
  const railWidth = () => (rail.offsetParent ? innerWidth - rail.getBoundingClientRect().left : 0);
  const kapanisTop = () => $('.kapanis')?.getBoundingClientRect().top ?? Infinity;

  return Object.assign(api, { render, progress, tooltip, showPanel, loading, noWebgl, barHeight, cardRight, railWidth, kapanisTop });
}
