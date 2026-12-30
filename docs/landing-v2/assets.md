# Graphics and licences

Nothing was bought and nothing was downloaded from an asset site. Cost: zero.

| Asset | Where it comes from | Licence |
|---|---|---|
| The room: desk, window, campus, laptop, lamp, books, notebook, planner, tumbler and davara, headphones, plants | Modelled for this page by `art/room.py` in Blender | Cruxion's own |
| Arduino Uno, breadboard, resistor, LED, wires, work mat | The app's own circuit lessons (`packages/circuit`, the first LED lesson), turned into solid parts by `art/parts.cjs` and `art/gear.py` | Cruxion's own |
| Wood grain (`wood.webp`) | Drawn with maths by `art/wood.py` | Cruxion's own |
| Reflections (`env-*.webp`) | The room photographed from its own desk by `art/bake.py` | Cruxion's own |
| The lesson on the laptop | Rebuilt in `src/app/home/Lesson.tsx` from the app's Two Sum lesson, level 7 | Cruxion's own |
| Night and morning light | Baked by `art/bake.py` | Cruxion's own |
| Crux in 3D, with walk, wave, cheer, think and look movements | Cruxion's own character, made lighter by `art/crux.py`, with one even face | Cruxion's own |
| Course pictures (`public/room/covers`) | The app's own set, `look/art/index.json` | Cruxion's own |
| Lexend, JetBrains Mono | Google Fonts, served from our site | SIL Open Font License 1.1 |
| Icons | Lucide | ISC |
| three.js, GSAP | npm, served from our site | MIT, and GSAP's standard no-charge licence |

Rebuild, from `art/`:

1. `node parts.cjs <main repo> <esbuild> <playwright-core> x` reads the circuit parts out of the app.
2. `Blender -b -P wood.py`, `Blender -b -P crux.py`, then `Blender -b -P bake.py -- geo`. Copy `out/anchors.json` to `src/world/`.
3. `sh bake.sh 160 <folder with sharp and @gltf-transform/cli>` renders the light and packs everything into `public/room`. About five minutes.
4. With the site running, `node stills.cjs <same folder> <playwright-core>` retakes the still pictures.
