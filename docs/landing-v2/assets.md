# Graphics and licences

Nothing was bought and nothing was downloaded from an asset site. Cost: zero.

| Asset | Where it comes from | Licence |
|---|---|---|
| The room: desk, window, campus, laptop, lamp, books, Arduino bench, notebook, planner, certificate, tumbler and davara, headphones, plants | Modelled for this page by `art/room.py` in Blender | Cruxion's own |
| Night and morning light | Baked by `art/bake.py` | Cruxion's own |
| Crux in 3D, with walk, wave, cheer, think and look movements | Cruxion's own character, made lighter by `art/crux.py` | Cruxion's own |
| Course pictures (`public/room/covers`) | The app's own set, `look/art/index.json` | Cruxion's own |
| Lexend, JetBrains Mono | Google Fonts, served from our site | SIL Open Font License 1.1 |
| Icons | Lucide | ISC |
| three.js, GSAP | npm, served from our site | MIT, and GSAP's standard no-charge licence |

Rebuild: `Blender -b -P art/bake.py -- geo`, then `Blender -b art/out/room.blend -P art/bake.py -- night 1500`, the same for `day`, then `node art/web.cjs <folder with sharp and @gltf-transform/cli>`.
