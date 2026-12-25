const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const uri = file => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, 'assets/textures', file)).toString('base64');
// Satellite imagery (Solar System Scope, CC BY 4.0) used by Night Flight and for lighting.
const names = ['day', 'night', 'clouds'];
const result = Object.fromEntries(names.map(name => [name, uri('earth-' + name + '.jpg')]));
fs.writeFileSync(path.join(root, 'assets/earth-textures.js'), 'window.EARTH_TEXTURES=' + JSON.stringify(result) + ';\n');
// Natural Earth I with shaded relief and ocean bottom (public domain), the Atlas base map.
fs.writeFileSync(path.join(root, 'assets/atlas-texture.js'), 'window.EARTH_TEXTURES=window.EARTH_TEXTURES||{};window.EARTH_TEXTURES.atlas=' + JSON.stringify(uri('natural-earth-1.jpg')) + ';\n');
// Natural Earth grey shaded relief with ocean bottom (public domain): drives the 3D terrain lighting.
fs.writeFileSync(path.join(root, 'assets/relief-texture.js'), 'window.EARTH_TEXTURES=window.EARTH_TEXTURES||{};window.EARTH_TEXTURES.relief=' + JSON.stringify(uri('natural-earth-gray-relief.jpg')) + ';\n');
