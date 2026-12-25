# Earth Vision · 地球视野

[中文](README.md) | **English**

An interactive globe and equal-area flat map that runs in the browser and works offline. Use it for everyday geography: looking up places, comparing distances, and checking day, night and local time around the world. It comes in two looks: Space and Relief. Repository: [Dfkaiai/earth-vision](https://github.com/Dfkaiai/earth-vision).

![Space · 3D globe](docs/screenshots/space-globe.jpg)

| Relief · 3D globe | Phone |
| --- | --- |
| ![Relief](docs/screenshots/relief-globe.jpg) | ![Phone](docs/screenshots/phone.jpg) |

## Usage

Double-click `index.html` to open it directly (file:// works, no internet connection needed), or run a local preview and visit http://127.0.0.1:5174/:

    python3 -m http.server 5174 --bind 127.0.0.1

You need a modern browser with WebGL support. Running it requires no account, API key, npm install or remote resources.

## Features

- **Chinese and English versions.** The button in the top right switches the interface, map labels, place cards and search results together, keeping your position and selection. The first visit follows the browser language; add `?lang=en` or `?lang=zh` to a link to choose one.
- **Two looks, switched in place.** The view picker in the top right switches between Space and Relief, and between the 3D globe and the equal-area flat map, without reloading the page; position, selection, zoom and layers are all kept. Space uses real satellite imagery, atmosphere, ocean glint, city lights and 3D terrain that changes with the direction of the sun. Relief uses an aurora emerald palette (emerald green, amber gold, ice white and indigo oceans) with exaggerated terrain, like a glowing terrain model.
- **Equal-area flat map.** Flat mode uses the Equal Earth equal-area projection; the base map, click picking, labels, distance measurement and outlines all share the same projection formulas.
- **Hover to preview, click to pin.** Pointing at land updates the yellow outline and the info card at the bottom together. Click or tap to pin a selection; moving off land returns to the pinned item. The card shows the flag, name (with the English name alongside in the Chinese version), capital or administrative center, affiliation, location, coordinates and a short description.
- **Live daylight.** As you move the pointer, drag the globe or drag the daylight time, the readout at the top shows the local solar time, solar altitude, day length, sunrise and sunset at the pointer in real time. The daylight band at the bottom redraws its day and night segments for the current latitude, and the map shows the sunrise line, the sunset line and the subsolar point.
- **World clock.** Time-zone clocks for Beijing, New York, London, Los Angeles and Tehran. Daylight saving time is handled by the browser's time-zone library, and the clocks follow the daylight time preview. Click a city to fly there.
- **Search.** Press `/` to open the centered search panel. It accepts Chinese names, English names and aliases for countries, regions and capitals; a capital match flies straight to that capital.
- **Tools.** Layer and label toggles, two-point great-circle distance measurement, atlas shortcuts to places, a zoom slider and north-up reset.
- **Keyboard shortcuts.** `/` search, arrow keys pan, `+` `-` zoom, `T` theme, `G` projection, `L` layers, `M` measure, `Esc` close.
- **Phone and touch.** The info card becomes a collapsible bottom card; tap to select, double-tap to zoom in, pinch to zoom and drag are supported.

## Project structure

    index.html              Page structure
    assets/studio.js        Rendering (WebGL globe / Equal Earth), labels, interaction, daylight and clocks
    assets/studio.css       Interface and the two themes
    assets/i18n.js          Chinese and English interface text, language switch
    assets/search.js        Search index and results panel
    assets/world-countries.js  Country geometry (Natural Earth)
    assets/country-meta.js     Chinese and English names, capitals, regions and notes
    assets/map-policy.js       Map display rules (Taiwan Province and others)
    assets/geography-labels.js Labels for seas, straits, islands, landforms, rivers and lakes
    assets/earth-textures.js   Embedded surface, night and cloud imagery (Space)
    assets/atlas-texture.js    Embedded Natural Earth I base map (Relief)
    assets/relief-texture.js   Embedded Natural Earth grayscale shaded relief (3D terrain in both looks)
    scripts/check.cjs          Static checks (assets, scripts, data, boundaries)
    scripts/browser-check.cjs  Optional browser acceptance checks (file://, four views, Taiwan Province rules, search, gestures, touch)

## Development and checks

The static checks need Node.js 24:

    node scripts/check.cjs

The browser checks are optional and need Playwright installed first (you can also point `CHROME_PATH` at a local Chrome):

    npm i -D playwright
    npx playwright install chromium
    node scripts/browser-check.cjs --shots ./check-shots

To repack the textures: `node scripts/pack-textures.cjs`.

## Data, privacy and limits

- The page does not upload search or view data; localStorage only remembers the language, theme, projection and layer toggles.
- The imagery and clouds are not live weather. Daylight is based on the subsolar point calculated from the local machine's time, solar time is calculated from longitude including the equation of time, and sunrise and sunset are estimated with the sun's upper limb at −0.833°, without accounting for terrain.
- The map covers 245 countries and regions, including small states such as Singapore, Maldives and Malta. Many smaller islands have no outline.
- Borders follow China's published map conventions, using Natural Earth's China point-of-view data (public domain), built by `scripts/build-borders.cjs`. This is not an official standard map and carries no map approval number; publishing maps in mainland China still requires review under its Map Management Regulations. The dashed line has 10 segments; the one east of Taiwan comes from `@surbowl/world-geo-json-zh` (Unlicense).
- Approximate boundaries, small islands, coastlines and capital matching vary in precision. Do not use them for navigation, surveying or determining official boundaries.
- Display rule: Taiwan is shown as "台湾省 / Taiwan Province", with Taipei as the provincial administrative center, and is highlighted together with China. The rule is in `assets/map-policy.js`. This describes how the application behaves; it is not a determination about the upstream data or legal status.

## License and contributing

Original code is licensed under MIT. The [third-party notices](THIRD_PARTY_NOTICES.md) (Chinese) list the CC BY 4.0 textures, the public domain Natural Earth boundaries and base maps, and the MIT icons separately; please do not describe all the material as original or as all MIT. See the [contributing guide](CONTRIBUTING.md) (Chinese), [security notes](SECURITY.md) (Chinese), [verification record](docs/VERIFICATION.md) (Chinese) and [changelog](CHANGELOG.md) (Chinese).
