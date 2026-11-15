// Sahne etiketleri: CanvasTexture sprite, ekranda sabit piksel boyunda (sizeAttenuation: false).
import * as THREE from 'three';

const SS = 3; // doku süper örnekleme (DPR 2 ekranda keskin kalsın)

export function createLabels(palette) {
  const css = getComputedStyle(document.documentElement);
  const mono = css.getPropertyValue('--font-mono').trim() || 'monospace';
  const ink = palette.ink.getStyle();
  const halo = palette.paper.getStyle();
  const all = [];
  let lang = 'tr';

  function draw(s) {
    const { text, px, weight, color } = s.userData;
    const str = typeof text === 'string' ? text : text[lang] ?? text.tr;
    const lines = str.split('\n');
    const c = s.userData.canvas;
    const g = c.getContext('2d');
    const font = `${weight} ${px * SS}px ${mono}`;
    g.font = font;
    const lh = Math.round(px * 1.3 * SS);
    const pad = Math.round(px * 0.35 * SS);
    const w = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width))) + pad * 2;
    const h = lh * lines.length + pad * 2;
    c.width = w;
    c.height = h;
    g.font = font;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(2, px * 0.22 * SS);
    g.strokeStyle = halo;
    g.fillStyle = color ?? ink;
    lines.forEach((l, i) => {
      g.strokeText(l, pad, pad + lh * (i + 0.5));
      g.fillText(l, pad, pad + lh * (i + 0.5));
    });
    s.material.map.dispose();
    s.material.map = new THREE.CanvasTexture(c);
    s.material.map.colorSpace = THREE.SRGBColorSpace;
    s.material.map.anisotropy = 1;
    s.material.map.generateMipmaps = false; // sabit piksel boyunda: mipmap yazıyı bulandırır
    s.material.map.minFilter = THREE.LinearFilter;
    s.material.needsUpdate = true;
    s.userData.aspect = w / h;
    s.userData.hpx = h / SS;
  }

  /** text: 'metin' | { tr, en }; anchor: [0..1, 0..1] sprite.center (0,0 = sol alt). */
  function label(text, { px = 12, weight = 400, color, anchor = [0, 0.5] } = {}) {
    const mat = new THREE.SpriteMaterial({
      map: new THREE.Texture(), transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false,
    });
    const s = new THREE.Sprite(mat);
    s.center.set(anchor[0], anchor[1]);
    s.renderOrder = 20;
    s.userData = { text, px, weight, color: color?.getStyle?.(), canvas: document.createElement('canvas'), opacity: 1 };
    draw(s);
    all.push(s);
    return s;
  }

  function setText(s, text) {
    s.userData.text = text;
    draw(s);
  }

  function setLang(l) {
    lang = l;
    for (const s of all) draw(s);
  }

  const v = new THREE.Vector3();
  const shown = (s) => {
    for (let o = s; o; o = o.parent) if (!o.visible) return false;
    return s.material.opacity > 0.05;
  };

  /** Her kare: piksel boyunu ekrana göre ölçekler; çakışan etiketlerden önceliği düşük olanı gizler. */
  function layout(camera, h) {
    const p11 = camera.projectionMatrix.elements[5];
    const w = h * camera.aspect;
    camera.updateMatrixWorld();
    const kept = [];
    // Öncelik: birincil etiket önce, sonra büyük etiket (ad, not), sonra eklenme sırası (sort kararlı)
    const size = (s) => s.userData.hpx * s.userData.hpx * s.userData.aspect;
    const order = all.filter((s) => {
      if (s.userData.culled) { s.userData.culled = false; s.visible = s.material.opacity > 0.01; }
      return shown(s);
    }).sort((a, b) => (a.userData.ikincil ? 1 : 0) - (b.userData.ikincil ? 1 : 0) || size(b) - size(a));
    for (const s of all) {
      const sy = (2 * s.userData.hpx) / (h * p11);
      s.scale.set(sy * s.userData.aspect, sy, 1);
    }
    for (const s of order) {
      s.updateWorldMatrix(true, false);
      v.setFromMatrixPosition(s.matrixWorld).project(camera);
      if (v.z > 1) continue;
      const hp = s.userData.hpx, wp = hp * s.userData.aspect;
      const x0 = ((v.x + 1) / 2) * w - s.center.x * wp, y0 = ((v.y + 1) / 2) * h - s.center.y * hp;
      const r = [x0 + 2, y0 + 2, x0 + wp - 2, y0 + hp - 2];
      const out = r[0] < 0 || r[2] > w;
      if (out || kept.some((k) => r[0] < k[2] && r[2] > k[0] && r[1] < k[3] && r[3] > k[1])) {
        s.visible = false;
        s.userData.culled = true;
      } else kept.push(r);
    }
  }

  function dispose() {
    for (const s of all) {
      s.material.map.dispose();
      s.material.dispose();
    }
  }

  return { label, setText, setLang, layout, dispose };
}

/** Etiket ya da grup görünürlüğü: opaklık 0'da görünmez. */
export function fade(obj, a) {
  obj.visible = a > 0.01;
  if (obj.isSprite) obj.material.opacity = a;
}
