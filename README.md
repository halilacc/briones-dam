# Briones Dam: how an earthfill dam sways

**Live site:** https://briones-dam.vercel.app

[![Briones Dam, an interactive 3D story](public/og.jpg)](https://briones-dam.vercel.app)

An interactive 3D version of a research paper. The page opens on a map of California's 1,536 dams and, as you scroll, descends to one of them: Briones Dam, a 78-metre earthfill dam near San Francisco Bay. Along the way it shows the dam's maximum section and zones, its foundation, the CSMIP accelerometers installed in 1975, the 16 earthquakes they recorded (2003–2021), and the result of the paper: the dam's first-mode natural frequency is about 1 Hz.

The research is from **Ilgac et al. (2025)**, *Soils and Foundations* 65(4), 101664, [doi:10.1016/j.sandf.2025.101664](https://doi.org/10.1016/j.sandf.2025.101664). This site is an independent thesis side project. It was not prepared or endorsed by the paper's authors or by EBMUD.

## What is on the page

| Section | Shows |
|---|---|
| California | 1,536 dams (DSOD + NID), the 41 with CESMD earthquake records, active faults (GEM) |
| Briones Dam | Real terrain (USGS 3DEP) and imagery (USGS National Map), crest line from OpenStreetMap |
| Maximum section | Zones of the embankment, drawn from Fig. 2 of the paper |
| Foundation | Orinda formation, borings and shear-wave velocities |
| Sensors | CSMIP station 58183: left abutment, mid crest and left crest, nine channels |
| Earthquakes | Epicentres and magnitudes (Mw 3.3–6.0) |
| Natural frequency | f₀ ≈ 1 Hz from eHVSR and SSR (the motion in the scene is illustrative) |
| Microtremor survey | Seven ambient-vibration points from June 2024 |

The site is bilingual (English and Turkish, `?lang=tr`) and works on phones. Animations can be turned off with the switch in the top bar.

## Sources

Every number on the site comes from a published source, and [`content.md`](content.md) lists which one (in Turkish). No values computed by me appear on the site.

- Paper: Ilgac et al. (2025), CC BY-NC-ND 4.0. Figures are shown unmodified, with figure number and attribution.
- Earthquake records: [CESMD](https://www.strongmotioncenter.org/) (station CE 58183)
- Dams: California Division of Safety of Dams (DSOD) open data, and the National Inventory of Dams (NID, USACE)
- Faults: GEM Global Active Faults
- Terrain and imagery: USGS 3DEP and the USGS National Map
- State outline: Natural Earth. Crest line: © OpenStreetMap contributors (ODbL)

## Running it

Requires Node.js 20 or later.

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # static site in dist/
```

Built with [Vite](https://vite.dev/) and [three.js](https://threejs.org/). There is no framework and no scroll library; the scroll position drives the camera directly.

The prepared data in `public/data/` is committed. `tools/veri_hazirla.py` rebuilds it from the raw downloads of the wider thesis project, which are not part of this repository.

## Layout

```
index.html            page shell and social preview tags
src/main.js           renderer, scroll → chapter progress, camera framing
src/chapters.js       chapter order and scroll weights
src/ca/               California map world
src/briones/          Briones world: terrain, section, sensors, labels
src/content/          all text (TR + EN) and figure captions
src/styles/           design tokens and layout
public/data/          prepared terrain, dams, faults, earthquakes
public/fig/           figures from the paper (CC BY-NC-ND 4.0)
public/fonts/libron/  Libron typeface (SIL Open Font License)
content.md            source for every claim on the site
```

## License

The code is released under the [MIT License](LICENSE). Content from other sources keeps its own license: the paper's figures are CC BY-NC-ND 4.0, the Libron typeface is under the SIL Open Font License ([`OFL.txt`](public/fonts/libron/OFL.txt)), and OpenStreetMap data is ODbL.

---

**Türkçe:** Ilgac vd. (2025) makalesinin etkileşimli 3D anlatımı. Kaliforniya'daki 1.536 barajın haritasından Briones Barajı'na iner; kesit, temel, ivmeölçerler, depremler ve yaklaşık 1 Hz doğal frekans. Bağımsız bir tez yan çalışmasıdır, makalenin yazarlarıyla bağı yoktur. Site: https://briones-dam.vercel.app/?lang=tr
