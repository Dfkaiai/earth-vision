// Rebuilds the geometry in assets/world-countries.js from Natural Earth's 1:10m data (public domain).
//   node scripts/build-borders.cjs <folder with the Natural Earth GeoJSON files>
// Needs mapshaper (npm i --no-save mapshaper) and these files from
// https://github.com/nvkelso/natural-earth-vector/tree/master/geojson :
//   ne_10m_admin_0_countries_chn, ne_10m_admin_0_countries, ne_10m_admin_0_disputed_areas,
//   ne_10m_admin_0_boundary_lines_land, ne_10m_admin_0_boundary_lines_maritime_indicator_chn
// Starting point: Natural Earth's "China point of view" country file. On top of it,
//   - areas Natural Earth records as "Admin. by India/Bhutan; Claimed by China" are joined to China
//     (islets of the South China Sea and the Diaoyu Islands are too small for outlines; they are labels in geography-labels.js),
//   - Taiwan Province, Hong Kong and Macao stay separate shapes that belong to China,
//   - Kashmir is its own disputed area with the ceasefire line.
// Names, flags and capitals are kept from the existing file; new places come from scripts/new-places.json.
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const mapshaper = require('mapshaper');
const src = path.resolve(process.argv[2] || '.'), root = path.resolve(__dirname, '..'), out = path.join(root, 'assets/world-countries.js');
const read = n => JSON.parse(fs.readFileSync(path.join(src, n + '.geojson'), 'utf8')).features;
const feature = (name, geometry) => ({ type: 'Feature', properties: { name }, geometry });
const polys = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
const fc = features => JSON.stringify({ type: 'FeatureCollection', features });

(async () => {
  const base = read('ne_10m_admin_0_countries_chn'), disputed = read('ne_10m_admin_0_disputed_areas');
  const names = { 'Hong Kong S.A.R.': 'Hong Kong', 'Macao S.A.R': 'Macao', 'Scarborough Reef': 'China', 'Aland': 'Åland Islands', 'São Tomé and Principe': 'São Tomé and Príncipe', 'Saint Barthelemy': 'Saint Barthélemy', 'Dhekelia Sovereign Base Area': 'Akrotiri and Dhekelia', 'Akrotiri Sovereign Base Area': 'Akrotiri and Dhekelia' };
  const area = f => f.properties.BRK_NAME || f.properties.NAME;
  const kashmir = disputed.filter(f => ['Jammu and Kashmir', 'Gilgit-Baltistan', 'Azad Kashmir', 'Siachen Glacier'].includes(area(f)));
  const claimed = disputed.filter(f => /Admin\. by (India|Bhutan); Claimed by China/.test(f.properties.NOTE_BRK || ''));
  // Taiwan, Penghu, Lanyu and nearby islets; Kinmen and Matsu stay with Fujian
  const tw = polys(read('ne_10m_admin_0_countries').find(f => f.properties.ADMIN === 'Taiwan').geometry).filter(p => p[0][0][0] > 119.2 && p[0][0][1] < 25.75);
  const taiwan = [feature('Taiwan', { type: 'MultiPolygon', coordinates: tw })];
  if (kashmir.length !== 4 || claimed.length < 6 || tw.length < 1) throw Error('Unexpected Natural Earth contents');
  const moved = [...kashmir.map(f => feature('Kashmir', f.geometry)), ...claimed.map(f => feature('China', f.geometry)), ...taiwan];
  const input = {
    'world.json': fc(base.filter(f => f.properties.ADMIN !== 'Brazilian Island').map(f => feature(names[f.properties.ADMIN] || f.properties.ADMIN, f.geometry))),
    'moved.json': fc(moved)
  };
  const result = await mapshaper.applyCommands('-i world.json name=world -i moved.json name=moved -erase target=world source=moved -merge-layers target=world,moved force name=all -clean target=all gap-fill-area=1km2 -dissolve2 fields=name -simplify dp variable interval="this.area < 3e9 ? 300 : 2500" keep-shapes -clean gap-fill-area=0 -o out.json precision=0.001 format=geojson', input);
  const shapes = JSON.parse(result['out.json']).features;

  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(out, 'utf8'), ctx);
  const old = new Map(ctx.window.WORLD_GEOJSON.features.map(f => [f.properties.name, f.properties]));
  const added = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-places.json'), 'utf8'));
  const label = new Map(base.map(f => [names[f.properties.ADMIN] || f.properties.ADMIN, [+f.properties.LABEL_X.toFixed(2), +f.properties.LABEL_Y.toFixed(2)]]));
  label.set('Taiwan', [121, 23.8]); label.set('Kashmir', [76, 34.8]); label.set('China', [104, 35]);
  const features = shapes.map(f => {
    const name = f.properties.name, props = old.get(name) || added[name];
    if (!props) throw Error('No data for ' + name);
    return { type: 'Feature', properties: { ...props, name, label: label.get(name) }, geometry: f.geometry };
  });
  const lines = async (n, keep) => { const r = await mapshaper.applyCommands('-i l.json -simplify dp interval=1500 keep-shapes -o out.json precision=0.001 format=geojson', { 'l.json': fc(read(n).filter(keep).map(f => feature('', f.geometry))) }); const g = JSON.parse(r['out.json']); return (g.features || g.geometries.map(geometry => ({ geometry }))).flatMap(f => f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates); };
  const extra = { dashes: await lines('ne_10m_admin_0_boundary_lines_maritime_indicator_chn', () => true), ceasefire: await lines('ne_10m_admin_0_boundary_lines_land', f => /^Line of control/.test(f.properties.FEATURECLA) && /India|Pakistan/.test(f.properties.ADM0_LEFT + f.properties.ADM0_RIGHT)) };
  /* The public-domain file stops at the Bashi Channel. The segment east of Taiwan is the centre line of the one in
     @surbowl/world-geo-json-zh 2.1.5 (Unlicense), whose README names a map approved as GS京(2022)1061号 as its reference. */
  extra.dashes.push([[122.509, 23.463], [122.789, 24.576]]);
  fs.writeFileSync(out, 'window.WORLD_GEOJSON = ' + JSON.stringify({ type: 'FeatureCollection', features }) + ';\nwindow.MAP_LINES = ' + JSON.stringify(extra) + ';\n');
  console.log(features.length + ' places, ' + fs.statSync(out).size + ' bytes, dropped: ' + [...old.keys()].filter(n => !features.some(f => f.properties.name === n)).join(', ') + ', dashes ' + extra.dashes.length + ', ceasefire ' + extra.ceasefire.length);
})().catch(e => { console.error(e); process.exit(1); });
