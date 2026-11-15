// 3D dünyanın renkleri tokens.css'ten okunur: renk değerleri tek yerde (Hallmark kilitli token kuralı).
import * as THREE from 'three';

const probe = () => {
  const el = document.createElement('i');
  el.style.display = 'none';
  document.body.appendChild(el);
  return el;
};

/** --color-world-sky → palette.worldSky (THREE.Color, sRGB'den doğrusala çevrilmiş). */
export function readPalette() {
  const el = probe();
  const css = getComputedStyle(document.documentElement);
  const out = {};
  for (const name of Array.from(document.styleSheets).flatMap(tokensOf)) {
    el.style.color = css.getPropertyValue(name).trim();
    const rgb = getComputedStyle(el).color; // tarayıcı oklch'yi rgb/color() olarak çözer
    const key = name.replace(/^--color-/, '').replace(/-(\w)/g, (_, c) => c.toUpperCase());
    out[key] = toColor(rgb);
  }
  el.remove();
  return out;
}

function tokensOf(sheet) {
  try {
    return Array.from(sheet.cssRules)
      .filter((r) => r.selectorText === ':root')
      .flatMap((r) => Array.from(r.style).filter((p) => p.startsWith('--color-')));
  } catch {
    return [];
  }
}

const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

function toColor(cssColor) {
  // Canvas her renk sözdizimini sRGB piksele çevirir (oklch, color(srgb …) dahil).
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = '#000';
  ctx.fillStyle = cssColor;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}
