// Optional browser acceptance check for Earth Vision.
// Opens index.html straight from disk (file://, network blocked) in Chromium and walks the
// acceptance list: four theme × projection views, hover/click, Taiwan Province rules, search,
// keyboard, gestures, touch (tap, double-tap, pinch), measuring, world clock, phone layout.
//
//   npm i -D playwright            # or have playwright-core available
//   node scripts/browser-check.cjs [--shots out-dir]
//
// CHROME_PATH=/path/to/chrome uses an installed Chrome instead of Playwright's Chromium.
'use strict';
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
let pw; for (const n of ['playwright', 'playwright-core']) { try { pw = require(n); break; } catch {} }
if (!pw) { console.error('Install playwright first: npm i -D playwright'); process.exit(2); }
const root = path.resolve(__dirname, '..');
const shotsDir = process.argv.includes('--shots') ? path.resolve(process.argv[process.argv.indexOf('--shots') + 1]) : null;
if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
const url = q => pathToFileURL(path.join(root, 'index.html')).href + q;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [], errors = [], remote = [];
const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail }); };

(async () => {
  const browser = await pw.chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
  async function open(q, opts = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
    await ctx.route(u => u.protocol !== 'file:', route => { remote.push(route.request().url()); route.abort(); });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(q + (/lang=/.test(q) ? '' : '&lang=zh')));
    await page.waitForFunction(() => window.__EARTH_READY__ === true, null, { timeout: 60000 });
    await page.evaluate(() => { const d = new Date(); d.setUTCHours(5, 0, 0, 0); __earth.setSolarTime(d.getTime()); });
    await sleep(600);
    return { ctx, page };
  }
  const shot = async (page, name) => { if (shotsDir) await page.screenshot({ path: path.join(shotsDir, name + '.png') }); };
  const at = (page, lon, lat) => page.evaluate(([a, b]) => { const p = __earth.project(a, b); return [p.x, p.y, p.z]; }, [lon, lat]);
  const insp = page => page.evaluate(() => __earth.inspector());

  // ── desktop, from disk ──
  let { ctx, page } = await open('?theme=atlas&view=globe');
  check('opens from file:// with no remote requests', remote.length === 0, remote.slice(0, 3));
  check('default view shows China', (await page.evaluate(() => __earth.state.selected)) === 'China');
  for (const [t, v] of [['atlas', 'globe'], ['atlas', 'flat'], ['night-flight', 'globe'], ['night-flight', 'flat']]) {
    await page.evaluate(([t, v]) => { __earth.setTheme(t); __earth.setViewMode(v); __earth.setView(108, v === 'flat' ? 0 : 28, 1); }, [t, v]); await sleep(700);
    const st = await page.evaluate(() => ({ theme: __earth.state.theme, view: __earth.state.viewMode, labels: window.__MAP_LABEL_AUDIT__.placed }));
    check(`view ${t} · ${v} renders with labels`, st.theme === t && st.view === v && st.labels > 10, st);
    const tools = await page.evaluate(() => ['layersButton', 'measureButton', 'placesButton', 'resetView', 'viewPicker', 'searchTrigger', 'zoomIn'].filter(id => { const r = document.getElementById(id).getBoundingClientRect(); return !(r.width > 0 && r.height > 0); }));
    check(`view ${t} · ${v}: all tools reachable`, tools.length === 0, tools);
    await shot(page, `view-${t}-${v}`);
  }
  await page.evaluate(() => { __earth.setTheme('atlas'); __earth.setViewMode('globe'); __earth.setView(108, 28, 1); }); await sleep(600);

  // hover Japan → China → Taiwan → China
  const seq = [];
  for (const [lon, lat] of [[138.5, 36.5], [104, 34], [121, 23.7], [110, 30]]) { const [x, y] = await at(page, lon, lat); await page.mouse.move(x, y, { steps: 10 }); await sleep(450); seq.push({ hover: await page.evaluate(() => __earth.state.hover), hl: await page.evaluate(() => __earth.highlightedNames()), i: await insp(page) }); }
  check('hover Japan shows Japan', seq[0].hover === 'Japan' && seq[0].i.name === '日本');
  check('hover mainland highlights China with Taiwan, Hong Kong and Macao', seq[1].hover === 'China' && ['China', 'Taiwan', 'Hong Kong', 'Macao'].every(n => seq[1].hl.includes(n)) && seq[1].hl.length === 4);
  const tw = seq[2].i;
  check('hover Taiwan: 台湾省 / Taiwan Province, Chinese flag, provincial centre Taipei, part of China', seq[2].hover === 'Taiwan' && tw.name === '台湾省' && tw.en === 'Taiwan Province' && tw.flag === '🇨🇳' && tw.capitalLabel.startsWith('省级行政中心') && tw.capital.startsWith('台北') && !/首都|Capital/.test(tw.capitalLabel) && /中国/.test(tw.sovereign || ''), tw);
  check('back to mainland clears Taiwan-only fields', seq[3].i.sovereign === null && seq[3].i.name === '中国');
  await shot(page, 'hover-taiwan-sequence-end');

  // search
  const s = await page.evaluate(() => Object.fromEntries(['日本', 'Tokyo', '台北', 'Taipei', '台湾', '台湾省', '中国台湾', '也门', 'Yemen'].map(q => [q, (__earthSearch(q)[0] || {}).name])));
  check('search terms resolve', s['日本'] === 'Japan' && s.Tokyo === 'Japan' && ['台北', 'Taipei', '台湾', '台湾省', '中国台湾'].every(k => s[k] === 'Taiwan') && s['也门'] === 'Yemen' && s.Yemen === 'Yemen', s);
  const places = await page.evaluate(() => ({ at: [[91.87, 27.59], [79.5, 35.2], [90.2, 28.2], [74.8, 34.1], [34.2, 45.2], [103.82, 1.36], [121, 23.8], [114.15, 22.4]].map(p => __earth.countryAt(...p)).join(), find: ['新加坡', '马尔代夫', 'Malta', '巴林', '香港', '多米尼克', 'Vatican', '福克兰'].map(q => (__earthSearch(q)[0] || {}).name).join() }));
  check('borders: points fall in the expected place', places.at === 'China,China,China,Kashmir,Ukraine,Singapore,Taiwan,Hong Kong', places.at);
  check('small states are searchable', places.find === 'Singapore,Maldives,Malta,Bahrain,Hong Kong,Dominica,Vatican,Falkland Islands', places.find);
  await page.mouse.move(1300, 160);
  await page.keyboard.press('/'); await sleep(200);
  check('"/" opens search', await page.isVisible('#spotlight'));
  await page.keyboard.type('Taipei'); await sleep(250); await page.keyboard.press('Enter'); await sleep(1500);
  check('Enter flies to Taiwan Province', (await insp(page)).name === '台湾省');
  await page.keyboard.press('/'); await sleep(150); await page.keyboard.press('Escape'); await sleep(150);
  check('Esc closes search', !(await page.isVisible('#spotlight')));

  // keyboard on the map
  await page.click('#globe', { position: { x: 720, y: 380 } }); await sleep(300);
  const z0 = await page.evaluate(() => __earth.state.zoom), y0 = await page.evaluate(() => __earth.state.yaw);
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('='); await sleep(700);
  check('arrow keys pan and +/- zoom', (await page.evaluate(() => __earth.state.yaw)) !== y0 && (await page.evaluate(() => __earth.state.zoom)) > z0);

  // drag, reverse, wheel, dateline, poles
  await page.evaluate(() => __earth.setView(108, 28, 1)); await sleep(200);
  const ya = await page.evaluate(() => __earth.state.yaw);
  await page.mouse.move(700, 400); await page.mouse.down(); await page.mouse.move(980, 410, { steps: 12 }); await page.mouse.up();
  const yb = await page.evaluate(() => __earth.state.yaw);
  await page.mouse.move(980, 400); await page.mouse.down(); await page.mouse.move(700, 390, { steps: 12 }); await page.mouse.up();
  check('drag follows and reverse takes over at once', yb !== ya && (await page.evaluate(() => __earth.state.yaw)) < yb);
  const zw = await page.evaluate(() => __earth.state.zoom); for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, -50); await sleep(30); } await sleep(700);
  check('wheel zoom is continuous', (await page.evaluate(() => __earth.state.zoom)) > zw * 1.4);
  await page.evaluate(() => __earth.setView(179.5, -17, 2)); await sleep(150);
  check('date line: Fiji picks on both sides', (await page.evaluate(() => [__earth.countryAt(178.5, -17.8), __earth.countryAt(-179.92, -16.82)])).every(n => n === 'Fiji'));
  await page.evaluate(() => __earth.setView(0, 89, 1)); await sleep(200);
  const north = await page.evaluate(() => __earth.state.pitch * 57.3);
  await page.evaluate(() => __earth.setView(0, -89, 1)); await sleep(200);
  check('both poles reachable', north > 88 && (await page.evaluate(() => __earth.state.pitch * 57.3)) < -88);

  // labels in dense regions
  for (const [name, lon, lat, z] of [['Southeast Asia', 110, 8, 2.4], ['Europe', 14, 50, 2.6]]) {
    await page.evaluate(([a, b, c]) => __earth.setView(a, b, c), [lon, lat, z]); await sleep(500);
    const ov = await page.evaluate(() => { const b = window.__MAP_LABEL_AUDIT__.boxes; let n = 0; for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const x = b[i], y = b[j]; if (x.right - x.left > 9 && y.right - y.left > 9 && x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top) n++; } return n; });
    check(`${name}: no overlapping place names`, ov === 0, ov);
  }

  // layers, measure, close and reselect
  await page.evaluate(() => __earth.setView(125, 33, 1.6)); await sleep(300);
  await page.click('#layersButton'); await sleep(250);
  const toggles = await page.locator('#popContent input[type=checkbox]').count();
  await page.locator('#popContent input[type=checkbox]').nth(1).click(); await sleep(200);
  check('layers panel toggles a layer', toggles >= 7 && (await page.evaluate(() => __earth.state.layers.borders)) === false);
  await page.locator('#popContent input[type=checkbox]').nth(1).click(); await page.keyboard.press('Escape');
  await page.click('#measureButton');
  for (const [lon, lat] of [[116.39, 39.9], [139.75, 35.69]]) { const [x, y] = await at(page, lon, lat); await page.mouse.click(x, y); await sleep(250); }
  const km = await page.evaluate(() => document.getElementById('measureStatus').textContent);
  check('measure Beijing–Tokyo ≈ 2,100 km', /2,(0[5-9]\d|1[0-4]\d) km/.test(km), km);
  await page.click('#measureButton'); await page.click('#closePanel'); await sleep(200);
  const emptyNow = await page.evaluate(() => document.getElementById('inspector').classList.contains('empty'));
  { const [x, y] = await at(page, 138.5, 36.5); await page.mouse.click(x, y); await sleep(300); }
  check('close the dossier, then select again', emptyNow && (await insp(page)).name === '日本');

  // live solar readout and world clock
  { const [x, y] = await at(page, 125, 0); await page.mouse.move(x, y, { steps: 5 }); await sleep(200); }
  const eq = await page.evaluate(() => document.getElementById('probeDay').textContent);
  { const [x, y] = await at(page, 125, 50); await page.mouse.move(x, y, { steps: 20 }); await sleep(200); }
  const n50 = await page.evaluate(() => document.getElementById('probeDay').textContent);
  check('live probe: day length changes with latitude', eq !== n50, [eq, n50]);
  const clocks = await page.evaluate(() => [...document.querySelectorAll('.wc-city')].map(b => b.getAttribute('aria-label')));
  check('world clock lists five time zones', clocks.length === 5 && /UTC\+3:30/.test(clocks[4]), clocks);
  await page.evaluate(() => { const r = document.getElementById('solarRange'); r.value = 3; r.dispatchEvent(new Event('input')); }); await sleep(250);
  const clocks2 = await page.evaluate(() => [...document.querySelectorAll('.wc-city')].map(b => b.getAttribute('aria-label')));
  check('world clock follows the daylight preview', clocks2[0] !== clocks[0], [clocks[0], clocks2[0]]);
  await page.evaluate(() => { localStorage.clear(); });
  await ctx.close();

  // ── English version ──
  ({ ctx, page } = await open('?theme=night-flight&view=globe&lang=en'));
  const han = () => page.evaluate(() => { // visible Chinese text or labels, except the button that switches back
    const out = [], bad = /[\u4e00-\u9fff]/;
    document.querySelectorAll('body *:not(script):not(style)').forEach(e => { if (e.id === 'langButton') return;
      for (const n of e.childNodes) if (n.nodeType === 3 && bad.test(n.data)) out.push(n.data.trim());
      for (const a of ['aria-label', 'title', 'placeholder', 'data-q']) if (bad.test(e.getAttribute(a) || '')) out.push(a + '=' + e.getAttribute(a)); });
    return out; });
  const drawn = () => page.evaluate(async () => { // everything painted on the label canvas during one frame
    const out = new Set(), p = CanvasRenderingContext2D.prototype, f = p.fillText; p.fillText = function (t, ...a) { out.add(t); return f.call(this, t, ...a); };
    window.dispatchEvent(new Event('resize')); await new Promise(r => setTimeout(r, 400)); p.fillText = f; return [...out]; });
  check('English: no Chinese left on the page', (await han()).length === 0, await han());
  for (const id of ['layersButton', 'placesButton', 'aboutButton', 'viewPicker']) { await page.click('#' + id); await sleep(150); check('English: ' + id + ' panel', (await han()).length === 0, await han()); await shot(page, 'en-' + id); await page.keyboard.press('Escape'); }
  const all = await page.evaluate(async () => { const bad = []; for (const c of __earth.countries) { __earth.focus(c.name); const t = document.getElementById('inspector').innerText + document.getElementById('panelCopy').textContent + document.getElementById('panelNote').textContent; if (/[\u4e00-\u9fff]|undefined|null/.test(t)) bad.push(c.name); } return bad; });
  check('English: every place card is complete', all.length === 0, all);
  for (const [lon, lat, z] of [[105, 30, 2.6], [15, 48, 3], [-60, 0, 2.4], [120, -5, 3]]) { await page.evaluate(([a, b, c]) => __earth.setView(a, b, c), [lon, lat, z]); await sleep(300); const t = await drawn(); check(`English: map labels at ${lon}, ${lat}`, t.length > 10 && !t.some(x => /[\u4e00-\u9fff]/.test(x)), t.filter(x => /[\u4e00-\u9fff]/.test(x))); }
  const es = await page.evaluate(() => Object.fromEntries(['Taiwan', 'Turkey', 'USA', 'Asuncion', '东京', 'xyzzy'].map(q => [q, (__earthSearch(q)[0] || {}).name])));
  check('English: search', es.Taiwan === 'Taiwan' && es.Turkey === 'Turkey' && es.USA === 'United States of America' && es.Asuncion === 'Paraguay' && es['东京'] === 'Japan' && !es.xyzzy, es);
  await page.evaluate(() => { __earth.focus('Taiwan'); }); await sleep(1200);
  const et = await insp(page); check('English: Taiwan Province rules hold', et.name === 'Taiwan Province' && et.sovereign === 'China' && et.capitalLabel === 'Provincial administrative centre' && et.flag === '🇨🇳', et);
  const before = await page.evaluate(() => [__earth.state.yaw, __earth.state.zoom, __earth.state.selected].join());
  await page.click('#langButton'); await sleep(400);
  check('switching language keeps place, zoom and selection', before === await page.evaluate(() => [__earth.state.yaw, __earth.state.zoom, __earth.state.selected].join()) && (await insp(page)).name === '台湾省');
  await page.goto(url('?theme=atlas')); await page.waitForFunction(() => window.__EARTH_READY__ === true, null, { timeout: 60000 });
  check('language choice is remembered', (await page.evaluate(() => document.documentElement.lang)) === 'zh-CN');
  await ctx.close();

  // ── solar data against published almanac values ──
  ({ ctx, page } = await open('?theme=atlas&view=globe'));
  const sun = await page.evaluate(async () => { const out = []; for (const t of ['2026-06-21T08:25:00Z', '2026-11-03T12:00:00Z', '2026-02-11T12:00:00Z']) { __earth.setSolarTime(Date.parse(t)); await new Promise(r => setTimeout(r, 300)); const w = __earth.state.solar.world; out.push([Math.asin(w[1]) * 57.29578, Math.atan2(w[0], w[2]) * 57.29578]); } return out; });
  // June solstice declination 23.44°; equation of time about +16.4 min (early Nov) and −14.2 min (mid Feb)
  check('sun position: solstice declination and equation of time', Math.abs(sun[0][0] - 23.44) < .02 && Math.abs(sun[1][1] + 4.1) < .1 && Math.abs(sun[2][1] - 3.55) < .1, sun);
  await ctx.close();

  // ── touch phone ──
  ({ ctx, page } = await open('?theme=night-flight&view=globe', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }));
  await shot(page, 'phone-night');
  const box = await page.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(); return { rib: r('inspector'), clock: r('worldClock'), seek: r('searchTrigger') }; });
  const ptools = await page.evaluate(() => ['layersButton', 'measureButton', 'placesButton', 'resetView', 'viewPicker', 'searchTrigger', 'themeMobile', 'viewMobile'].filter(id => { const r = document.getElementById(id).getBoundingClientRect(); return !(r.width > 0 && r.height > 0); }));
  check('phone: all tools reachable', ptools.length === 0, ptools);
  const fits = () => page.evaluate(() => ['searchTrigger', 'langButton', 'viewPicker', 'inspector'].filter(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }));
  const zhOut = await fits(); await page.tap('#langButton'); await sleep(200); const enOut = await fits(); await page.tap('#langButton'); await sleep(200);
  check('phone: top bar fits the screen in both languages', zhOut.length + enOut.length === 0, [zhOut, enOut]);
  check('phone: dossier, clock and search do not overlap', box.clock.top >= box.seek.bottom && box.rib.top > box.clock.bottom, box);
  { const [x, y] = await at(page, 138.5, 36.5); await page.touchscreen.tap(x, y); await sleep(400); }
  check('touch tap selects Japan', (await insp(page)).name === '日本');
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  { const [x, y] = await at(page, 105, 34); const z = await page.evaluate(() => __earth.state.zoom);
    await touch('touchStart', [[x, y]]); await touch('touchEnd', []); await sleep(120); await touch('touchStart', [[x, y]]); await touch('touchEnd', []); await sleep(900);
    check('touch double-tap zooms in', (await page.evaluate(() => __earth.state.zoom)) > z * 1.3); }
  { const z = await page.evaluate(() => __earth.state.zoom), cx = 195, cy = 330;
    await touch('touchStart', [[cx - 30, cy], [cx + 30, cy]]);
    for (let i = 1; i <= 10; i++) { await touch('touchMove', [[cx - 30 - i * 6, cy], [cx + 30 + i * 6, cy]]); await sleep(16); }
    await touch('touchEnd', []); await sleep(300);
    check('touch pinch zooms', (await page.evaluate(() => __earth.state.zoom)) > z * 1.4); }
  { const y1 = await page.evaluate(() => __earth.state.yaw); await touch('touchStart', [[200, 300]]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[200 + i * 15, 300]]); await sleep(16); } await touch('touchEnd', []); await sleep(100);
    check('touch drag pans', (await page.evaluate(() => __earth.state.yaw)) !== y1); }
  await ctx.close(); await browser.close();

  check('no page or console errors', errors.length === 0, errors.slice(0, 5));
  const failed = results.filter(r => !r.ok);
  for (const r of results) console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok ? '' : '  ' + JSON.stringify(r.detail)));
  console.log(JSON.stringify({ result: failed.length ? 'FAIL' : 'PASS', passed: results.length - failed.length, failed: failed.length }));
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
