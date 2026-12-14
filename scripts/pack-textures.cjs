const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const names = ['day', 'night', 'clouds'];
const result = Object.fromEntries(names.map(name => [name, 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, 'assets/textures/earth-' + name + '.jpg')).toString('base64')]));
fs.writeFileSync(path.join(root, 'assets/earth-textures.js'), 'window.EARTH_TEXTURES=' + JSON.stringify(result) + ';\n');
