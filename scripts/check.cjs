const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),files=[],skip=new Set(['node_modules','.git','dist','dist-widget','.test-build','.cache']);
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(skip.has(e.name))continue;const p=path.join(d,e.name);if(e.isSymbolicLink())throw Error('Symlink in release: '+path.relative(root,p));if(e.isDirectory())walk(p);else files.push(p);}}
walk(root);
const prohibited=[/\/Users\/[\w.-]+\//,/\/Volumes\//,/git\.chatgpt-team\.site/,/cli_[a-z0-9]{8,}/i,/blk_[a-z0-9]{8,}/i,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/(?:app_secret|client_secret|access_token|refresh_token|api_key)\s*[:=]\s*["'][^"']{12,}["']/i];
const findings=[];
for(const p of files){const rel=path.relative(root,p);if(rel==='scripts/check.cjs')continue;if(/\.(?:js|cjs|mjs|ts|tsx|json|html|md|yml|yaml|css|example)$/.test(p)){const s=fs.readFileSync(p,'utf8');if(prohibited.some(r=>r.test(s)))findings.push(rel);}}
assert.deepEqual(findings,[],'Private-path/identifier/credential patterns: '+findings.join(', '));
for(const n of ['README.md','README.en.md','LICENSE','THIRD_PARTY_NOTICES.md','CONTRIBUTING.md','SECURITY.md'])assert(fs.existsSync(path.join(root,n)),n+' missing');
const entry=fs.existsSync(path.join(root,'src/App.tsx'))?'src/index.html':'index.html',source=fs.readFileSync(path.join(root,entry),'utf8');
const refs=[...source.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(m=>m[1]).filter(s=>!s.startsWith('#'));
for(const ref of refs){assert(!/^https?:|^\/\//i.test(ref),'Remote runtime reference: '+ref);assert(fs.existsSync(path.resolve(root,path.dirname(entry),ref.split('?')[0])),'Missing asset: '+ref);}
if(fs.existsSync(path.join(root,'assets/world-countries.js'))){
 const context={window:{},console};vm.createContext(context);
 for(const name of ['world-countries.js','country-meta.js','map-policy.js','geography-labels.js','earth-textures.js','atlas-texture.js','relief-texture.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',name),'utf8'),context,{filename:name,timeout:10000});
 assert(context.window.WORLD_GEOJSON.features.length>240,'Country data missing');
 assert(context.window.WORLD_GEOJSON.features.some(f=>f.properties.name==='China'),'China data missing');
 assert(context.window.WORLD_GEOJSON.features.every(f=>f.geometry&&f.geometry.coordinates),'Invalid geometry');
 const {COUNTRY_META:meta,GEOGRAPHY_LABELS:labels}=context.window;
 for(const f of context.window.WORLD_GEOJSON.features){const m=meta[f.properties.name];assert(m&&m.regionZh&&m.regionEn,'Region missing: '+f.properties.name);
  for(const o of [m,...(m.capitals||[])])for(const k of Object.keys(o))if(k.endsWith('Zh')&&o[k])assert(k==='capitalZh'||k==='capitalLabelZh'||o[k.slice(0,-2)+'En'],'English text missing: '+f.properties.name+' '+k);}
 for(const [kind,items] of Object.entries(labels))for(const it of items)assert(it.length===4&&/[\u4e00-\u9fff]/.test(it[0])&&(it[1]===null||/^[\x20-\u024f]+$/.test(it[1]))&&Math.abs(it[2])<=180&&Math.abs(it[3])<=90,'Bad label: '+kind+' '+it[0]);
 assert(context.window.MAP_LINES.dashes.length===10&&context.window.MAP_LINES.ceasefire.length,'Dashed lines missing');
 for(const f of context.window.WORLD_GEOJSON.features)assert(Array.isArray(f.properties.label),'Label point missing: '+f.properties.name);
 for(const key of ['day','night','clouds','atlas','relief'])assert(context.window.EARTH_TEXTURES[key].startsWith('data:image/'),'Texture missing: '+key);
 for(const f of files.filter(p=>/\.(?:js|cjs)$/.test(p)))new vm.Script(fs.readFileSync(f,'utf8'),{filename:f});
}
console.log(JSON.stringify({result:'PASS',files:files.length,checks:['release-boundary','private-config-patterns','required-documents','local-assets','offline-data-and-js-when-applicable']}));
