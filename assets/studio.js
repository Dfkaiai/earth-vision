/* Earth Vision · Studio
 * Renderer derived from the original observatory.js (same data, textures, picking,
 * label policy). Changes, with reasons:
 *  - Theme and projection switch in place (no reload): keeps position, selection, zoom, layers.
 *  - Flat map is now Equal Earth (equal-area). Shader inverse, picking, labels, measure,
 *    outlines all go through the same forward/inverse functions.
 *  - Day/night uses the real subsolar point per pixel (terminator), instead of dimming the
 *    whole globe by the view centre's time.
 *  - Hover previews in the inspector; click pins. Leaving land returns to the pinned place.
 *  - Labels use haloed sans text, capital dots are reserved before labels are placed, and
 *    occlusion rectangles come from the live UI panels ([data-occlude]).
 */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const I18N=window.EARTH_I18N,L=I18N.L,isEn=()=>I18N.lang==='en';
const root=document.documentElement;
const rad=x=>x*Math.PI/180, deg=x=>x*180/Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), norm=x=>((x+180)%360+360)%360-180;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const features=window.WORLD_GEOJSON.features, meta=window.COUNTRY_META||{};
const canvas=$('globe'), labelCanvas=$('labels'), fadeCanvas=$('fade'), ctx=labelCanvas.getContext('2d');

/* ── data (unchanged policy from original) ── */
const LINES=window.MAP_LINES||{};
const commonNames={China:"中国","United States of America":"美国","United Kingdom":"英国","South Korea":"韩国","North Korea":"朝鲜",Taiwan:"台湾省"};
const copy={
China:"从青藏高原到东南沿海，山川与河流连接着广阔的东亚大陆。向北寻找蒙古高原，向南探索季风塑造的海岸。",
Japan:"日本列岛位于西北太平洋。从北海道到琉球群岛，岛弧沿亚洲大陆东缘延伸，山地与海岸相互交织。",
India:"喜马拉雅山脉以南，恒河平原连接德干高原，印度半岛伸入阿拉伯海与孟加拉湾之间。",
France:"法国本土位于欧洲西部，连接大西洋与地中海；阿尔卑斯山和比利牛斯山构成鲜明的地形边界。地图也包含法属圭亚那等海外领土。",
Brazil:"亚马孙盆地与巴西高原构成南美洲东部的广阔地貌，大西洋海岸向南延伸。",
Australia:"印度洋与太平洋之间的大陆。干旱内陆、东部山地与广阔海岸共同塑造了澳大利亚。",
"United States of America":"本土横贯北美大陆中部，连接大西洋与太平洋；阿拉斯加与夏威夷呈现出截然不同的高纬度和海岛地貌。",
Russia:"横跨欧亚大陆北部，从东欧平原、乌拉尔山脉到西伯利亚，再延伸至太平洋沿岸。",
Yemen:"也门位于阿拉伯半岛西南端，面向红海和亚丁湾。萨那地处高原；亚丁是重要的沿海城市。",
Taiwan:"台湾省位于中国东南沿海，隔台湾海峡与福建相望；台北市作为省级行政中心表示。"
};
const copyEn={
"China": "From the Tibetan Plateau to the southeast coast, mountains and great rivers tie together a vast part of East Asia. Look north for the Mongolian Plateau and south for coasts shaped by the monsoon.",
"Japan": "The Japanese archipelago lies in the northwest Pacific. From Hokkaido to the Ryukyu Islands, the arc follows the eastern edge of the Asian continent, with mountains close to the sea.",
"India": "South of the Himalayas, the Ganges plain meets the Deccan Plateau, and the peninsula reaches out between the Arabian Sea and the Bay of Bengal.",
"France": "Mainland France lies in Western Europe between the Atlantic and the Mediterranean, with the Alps and the Pyrenees as natural borders. This map also includes some overseas territory, such as French Guiana.",
"Brazil": "The Amazon Basin and the Brazilian Highlands make up much of eastern South America, with a long Atlantic coast running south.",
"Australia": "A continent between the Indian and Pacific Oceans, shaped by a dry interior, eastern highlands and long coasts.",
"United States of America": "The contiguous states span North America from the Atlantic to the Pacific. Alaska reaches into the Arctic, and Hawaii is a chain of volcanic islands in the Pacific.",
"Russia": "Stretches across northern Eurasia, from the East European Plain and the Urals through Siberia to the Pacific coast.",
"Yemen": "Yemen sits at the southwest corner of the Arabian Peninsula, facing the Red Sea and the Gulf of Aden. Sana'a stands in the highlands; Aden is the main port city.",
"Taiwan": "Taiwan Province lies off China's southeast coast, across the Taiwan Strait from Fujian. Taipei is shown as the provincial administrative centre."
};
function polygons(f){return f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;}
function unwrap(ring){let previous=ring[0][0];return ring.map(([lon,lat],i)=>{if(i){while(lon-previous>180)lon-=360;while(lon-previous< -180)lon+=360;}previous=lon;return [lon,lat];});}
function area(r){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return Math.abs(a/2);}
function bbox(ring){let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;for(const [x,y] of ring){if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y;}return [a,b,c,d];}
const countries=features.map((f,i)=>{
 const p=f.properties,m=meta[p.name]||{},rings=polygons(f).map(poly=>poly.map(unwrap));
 const main=rings.map(r=>r[0]).sort((a,b)=>area(b)-area(a))[0];
 const anchor=p.label;
 const capital=Array.isArray(m.capitals)?m.capitals:[{zh:m.capitalZh||p.capital,en:m.capitalEn||p.capital,lon:m.capitalLon??p.capital_lon,lat:m.capitalLat??p.capital_lat}];
 const boxes=rings.map(r=>bbox(r[0]));
 return {i,f,p,m,rings,boxes,anchor,name:p.name,parent:p.parentName||null,zh:commonNames[p.name]||p.zh||p.name,en:m.displayEn||p.displayEn||p.name,flag:m.flag||p.flag||'◌',area:area(main),
  provincial:!!(p.parentName||m.capitalLabelZh&&m.capitalLabelZh!=='首都'),
  capital:capital.filter(c=>Number.isFinite(c.lon)&&Number.isFinite(c.lat))};
});
const nameOf=c=>L(c.zh,c.en),capOf=cap=>L(cap.zh,cap.en||cap.zh);
const byName=new Map(countries.map(c=>[c.name,c]));
const countryOrder=countries.slice().sort((a,b)=>b.area-a.area);
const oceans=[[160,12,'太平洋','Pacific Ocean'],[-150,4,'太平洋','Pacific Ocean'],[-30,12,'大西洋','Atlantic Ocean'],[78,-18,'印度洋','Indian Ocean'],[-10,82,'北冰洋','Arctic Ocean'],[100,-58,'南冰洋','Southern Ocean']];

/* ── state ── */
const styleOf=()=>state.theme==='night-flight'?'space':'relief';
let saved={};try{saved=JSON.parse(localStorage.getItem('earthvision-studio')||'{}');}catch{}
const HOME={lon:108,lat:28,zoom:1};
const state={yaw:rad(-HOME.lon),pitch:rad(HOME.lat),zoom:1,targetZoom:1,viewMode:root.dataset.view==='flat'?'flat':'globe',theme:root.dataset.theme,
 selected:'China',hover:null,drag:null,pointers:new Map(),vx:0,vy:0,focus:null,measure:false,measurePoints:[],
 layers:Object.assign({solar:true,borders:true,clouds:true,graticule:true,countries:true,capitals:true,oceans:true,geography:true},saved.layers||{}),
 ready:false,frame:0,last:0,solar:{amount:1,elevation:0,phase:'day',hour:12},solarOffset:0,solarNow:null,collapsed:false};
const view={w:0,h:0,cx:0,cy:0,r:0,dpr:1,tcx:0,tcy:0,tr:0,availW:0,availH:0,tw:0,th:0};
let gl,program,uniforms={},textures=[],dirty=true,hoverPending=null,hoverAt=0,lastMask='',toastTimer,layoutDirty=true;
const perf={cpu:[],intervals:[],frames:0,errors:[]};
const recent=[];
function persist(){try{localStorage.setItem('earthvision-studio',JSON.stringify({theme:state.theme,view:state.viewMode,layers:state.layers}));localStorage.setItem('earthvision-theme',state.theme);}catch{}}
window.addEventListener('error',e=>perf.errors.push(String(e.message||e)));

/* ── Equal Earth (Šavrič, Patterson & Jenny 2018) ── */
const A1=1.340264,A2=-0.081106,A3=0.000893,A4=0.003796,EM=Math.sqrt(3)/2;
const EE_XMAX=Math.PI/(EM*A1), EE_YMAX=(()=>{const t=Math.PI/3,t2=t*t,t6=t2*t2*t2;return t*(A1+A2*t2+t6*(A3+A4*t2));})();
function eeForward(l,p){const t=Math.asin(EM*Math.sin(p)),t2=t*t,t6=t2*t2*t2;return [l*Math.cos(t)/(EM*(A1+3*A2*t2+t6*(7*A3+9*A4*t2))),t*(A1+A2*t2+t6*(A3+A4*t2))];}
function eeInverse(x,y){let t=y/A1;for(let i=0;i<12;i++){const t2=t*t,t6=t2*t2*t2,f=t*(A1+A2*t2+t6*(A3+A4*t2))-y,fp=A1+3*A2*t2+t6*(7*A3+9*A4*t2),d=f/fp;t-=d;if(Math.abs(d)<1e-10)break;}const t2=t*t,t6=t2*t2*t2,fp=A1+3*A2*t2+t6*(7*A3+9*A4*t2);return [EM*x*fp/Math.cos(t),Math.asin(clamp(Math.sin(t)/EM,-1,1))];}

/* ── projection ── */
function camera(lon,lat){const a=rad(lon),b=rad(lat),x=Math.cos(b)*Math.sin(a),y=Math.sin(b),z=Math.cos(b)*Math.cos(a),sy=Math.sin(state.yaw),cy=Math.cos(state.yaw),sp=Math.sin(state.pitch),cp=Math.cos(state.pitch),x1=cy*x+sy*z,z1=-sy*x+cy*z;return {x:x1,y:cp*y-sp*z1,z:sp*y+cp*z1};}
function flatBase(){return Math.min(view.availW/(2*EE_XMAX),view.availH/(2*EE_YMAX))*.94;}
function flatScale(){return flatBase()*state.zoom;}
function flatCenterY(){return eeForward(0,state.pitch)[1];}
function pitchLimit(){if(state.viewMode!=='flat')return Math.PI/2;const y=EE_YMAX-(view.availH/2)/flatScale();return y<=0?0:Math.abs(eeInverse(0,y)[1]);}
function minZ(){return state.viewMode==='flat'?1:.72;}
function maxZ(){return state.viewMode==='flat'?Math.max(2,5*view.r/Math.max(1,flatBase()*.8616)):5;}
function fz(z){return state.viewMode==='flat'?clamp(z*view.r/Math.max(1,flatBase()*.8616),1,maxZ()):z;}
function effZoom(){return state.viewMode==='flat'?flatScale()*.8616/Math.max(1,view.r):state.zoom;}
function constrainPitch(v){return clamp(v,-pitchLimit(),pitchLimit());}
function project(lon,lat){
 if(state.viewMode==='flat'){const s=flatScale(),cl=norm(-deg(state.yaw)),[X,Y]=eeForward(rad(norm(lon-cl)),rad(lat));return {x:view.cx+X*s,y:view.cy-(Y-flatCenterY())*s,z:1};}
 const c=camera(lon,lat),r=view.r*state.zoom;return {x:view.cx+c.x*r,y:view.cy-c.y*r,z:c.z};
}
function invert(x,y){
 if(state.viewMode==='flat'){const s=flatScale(),X=(x-view.cx)/s,Y=flatCenterY()-(y-view.cy)/s;if(Math.abs(Y)>EE_YMAX)return null;const [l,p]=eeInverse(X,Y);if(Math.abs(l)>Math.PI)return null;return [norm(-deg(state.yaw)+deg(l)),deg(p)];}
 const r=view.r*state.zoom,px=(x-view.cx)/r,py=(view.cy-y)/r,z2=1-px*px-py*py;if(z2<0)return null;const z=Math.sqrt(z2),sp=Math.sin(state.pitch),cp=Math.cos(state.pitch),sy=Math.sin(state.yaw),cy=Math.cos(state.yaw),wy=cp*py+sp*z,z1=-sp*py+cp*z,wx=cy*px-sy*z1,wz=sy*px+cy*z1;return [norm(deg(Math.atan2(wx,wz))),deg(Math.asin(clamp(wy,-1,1)))];
}
function inRing(lon,lat,ring){const average=ring.reduce((a,p)=>a+p[0],0)/ring.length;lon+=Math.round((average-lon)/360)*360;let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>lat)!==(b[1]>lat)&&lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
function inBox(lon,lat,b){if(lat<b[2]||lat>b[3])return false;for(const s of [0,-360,360]){const L=lon+s;if(L>=b[0]&&L<=b[1])return true;}return false;}
function countryAt(lon,lat){return countries.find(c=>c.rings.some((p,k)=>inBox(lon,lat,c.boxes[k])&&inRing(lon,lat,p[0])&&!p.slice(1).some(r=>inRing(lon,lat,r))))||null;}

/* ── layout: map centre follows the free area between live panels ── */
function rectOf(el){if(!el||el.hidden||getComputedStyle(el).display==='none')return null;return el.getBoundingClientRect();}
function layout(snap){
 const w=innerWidth,h=innerHeight,mobile=w<=760;
 const top=mobile?(rectOf(document.querySelector('.masthead'))?.bottom||0):58;
 const rib=rectOf($('inspector')),rail=rectOf($('dock'));
 const bottom=rib?rib.top:h,right=rail&&!mobile?rail.left-36:w,left=mobile?0:236;
 const aw=Math.max(200,(mobile?w:right-left)-16),ah=Math.max(200,bottom-top-(mobile?12:22));
 view.tcx=mobile?w/2:(left+right)/2;view.tcy=top+(bottom-top)/2;
 view.tr=mobile?Math.min(aw*.5,ah*.5):Math.min(ah*.5,aw*.5);
 view.tw=state.viewMode==='flat'?(mobile?w-12:Math.min(w-150,aw+220)):aw;view.th=ah;
 if(state.viewMode==='flat'&&!mobile)view.tcx=w/2;
 if(styleOf()==='space'&&state.viewMode==='globe'){view.tr=mobile?w*.62:Math.min(h*.66,w*.42);view.tcx=mobile?w*.55:w*.60;view.tcy=mobile?h*.42:h*.60;}
 if(snap||!view.r){view.cx=view.tcx;view.cy=view.tcy;view.r=view.tr;view.availW=view.tw;view.availH=view.th;}
 layoutDirty=false;
}
function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);if(w!==view.w||h!==view.h||dpr!==view.dpr){Object.assign(view,{w,h,dpr});canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);labelCanvas.width=canvas.width;labelCanvas.height=canvas.height;fadeCanvas.width=canvas.width;fadeCanvas.height=canvas.height;if(gl)gl.viewport(0,0,canvas.width,canvas.height);layout(true);dirty=true;}else if(layoutDirty)layout(false);}
function easeLayout(dt){const k=reduce?1:1-Math.exp(-dt/90);let moving=false;for(const [a,b] of [['cx','tcx'],['cy','tcy'],['r','tr'],['availW','tw'],['availH','th']]){const d=view[b]-view[a];if(Math.abs(d)>.3){view[a]+=d*k;moving=true;}else view[a]=view[b];}return moving;}

/* ── shaders ── */
const vertex='attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
const fragment=String.raw`
precision highp float;
varying vec2 uv;
uniform vec2 resolution,center;
uniform float styleMode;
uniform float radius,yaw,pitch,night,borders,clouds,grid,flatMapMode,flatScale,flatCY;
uniform float flatCenterLon;
uniform vec3 sunWorld,sunCam;
uniform sampler2D dayMap,nightMap,cloudMap,borderMap,highlightMap,landMap,atlasMap,reliefMap;
const float PI=3.141592653589793;
const float A1=1.340264,A2=-0.081106,A3=0.000893,A4=0.003796,EM=0.8660254;
vec3 background(vec2 pixel,vec2 p){
 vec2 q=(pixel/resolution)-.5;
 // Atlas: pale sky with a soft light pool behind the globe and two faint orbit rings
 vec3 sky=mix(vec3(.886,.925,.976),vec3(.965,.976,.988),clamp(uv.y*-1.+1.,0.,1.)*.0+clamp(1.-uv.y,0.,1.));
 float pool=exp(-dot(p,p)*.55);
 sky=mix(sky,vec3(1.),pool*.55);
 float dd=length(p);
 float rings=0.;
 if(flatMapMode<.5){for(int i=0;i<2;i++){float rr=1.22+float(i)*.30;rings+=(1.-smoothstep(0.,1.4/radius,abs(dd-rr)))*(.22-.08*float(i));}}
 sky=mix(sky,vec3(.36,.52,.86),rings*.5);
 // Night Flight: deep navy with a faint nebula and stars
 vec3 space=mix(vec3(.030,.060,.125),vec3(.006,.012,.028),clamp(length(q)*1.5,0.,1.));
 space+=vec3(.05,.03,.09)*exp(-dot(q-vec2(.32,-.22),q-vec2(.32,-.22))*9.);
 vec2 cell=floor(pixel*.33),loc=fract(pixel*.33)-.5;
 float h=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
 float star=step(.9975,h)*smoothstep(.3,.02,length(loc))*(.4+.6*fract(h*91.7));
 space+=vec3(.78,.86,1.)*star*.75;
 vec3 bg=mix(sky,space,night);
 if(styleMode>1.5&&styleMode<2.5){
  float rq=clamp(length(q)*1.5,0.,1.);
  vec3 c0=vec3(.07,.045,.15),c1=vec3(.012,.006,.03);
  bg=mix(c0,c1,rq);
  vec2 gg=abs(fract(pixel/42.)-.5);float gl=1.-smoothstep(0.,.02,min(gg.x,gg.y));
  vec3 gc=vec3(.4,.9,.8);
  bg+=gc*gl*.035*(1.-rq);
 }
 return bg;
}
vec3 surfaceColor(vec3 w,vec2 st,float viewEdge,float pxDeg){
 vec3 surface=texture2D(dayMap,st).rgb;
 float sd=dot(w,sunWorld);
 float day=smoothstep(-.10,.10,sd);
 float lit=clamp(sd*1.6+.25,0.,1.);
 vec3 cities=texture2D(nightMap,st).rgb;
 float land=texture2D(landMap,st).a;
 float lum=dot(surface,vec3(.299,.587,.114));
 // Atlas: Natural Earth I (land cover colours, shaded relief, ocean-floor relief), gently graded.
 vec3 base=texture2D(atlasMap,st).rgb;
 float bl=dot(base,vec3(.299,.587,.114));
 base=mix(vec3(bl),base,1.18);
 base=(base-.5)*1.08+.52;
 base=mix(base*vec3(.80,.90,1.02),base,land);
 vec3 atlas=base*mix(.52,1.,day);
 atlas=mix(atlas,atlas*vec3(.62,.72,1.08),(1.-day)*.65);
 atlas+=cities*vec3(1.,.86,.58)*pow(1.-day,1.3)*1.35*land;
 // Night Flight: true lighting, city lights, sun glint handled in main()
 vec3 flight=surface*(.03+day*(.30+.82*pow(lit,.75)))+cities*pow(1.-day,1.4)*2.5;
 if(styleMode>.5&&styleMode<1.5){
  // terrain: Natural Earth's shaded relief, stronger where the sun is low (near the terminator)
  float hsB=clamp((texture2D(reliefMap,st).r-.50)/.40,0.,1.);
  float terr=mix(1.,.42+1.05*hsB,mix(.55,.95,1.-lit));
  flight*=mix(1.,terr,land*day);
 }
 float blue=max(0.,surface.b-max(surface.r,surface.g));
 flight+=vec3(.0,.025,.06)*blue*day;
 vec3 color=mix(atlas,flight,night);
 float relC=texture2D(reliefMap,st).r;
 if(styleMode>1.5){
  float hs=clamp((relC-.50)/.40,0.,1.);
  {
   vec3 b=texture2D(atlasMap,st).rgb;float bl=dot(b,vec3(.3,.59,.11));
   float veg=clamp((b.g-max(b.r,b.b)*.96)*9.,0.,1.);
   float snow=smoothstep(.74,.9,bl);
   float sh=pow(hs,1.05);
   float sd2=clamp((relC-.12)/.40,0.,1.);
   // aurora emerald: emerald lowlands, amber deserts, ice peaks, indigo-violet ocean
   vec3 c=mix(vec3(.96,.62,.24),vec3(.06,.66,.48),veg);c=mix(c,vec3(.86,.96,1.),snow);
   vec3 landR=mix(c*vec3(.10,.10,.30),c*1.12,sh);
   vec3 seaR=mix(vec3(.035,.025,.13),vec3(.20,.26,.70),smoothstep(.05,.95,sd2));
   color=mix(seaR,landR,land);
   color*=mix(.42,1.,day);color=mix(color,color*vec3(.7,.8,1.15),(1.-day)*.4);
   color+=cities*vec3(1.,.82,.5)*pow(1.-day,1.3)*2.0*land;
  }
 }
 float twilight=exp(-sd*sd*120.);
 color+=vec3(.6,.25,.05)*twilight*mix(.06,.25,night);
 float cloud=pow(texture2D(cloudMap,st).r,1.6)*clouds;
 color=mix(color,vec3(.95,.97,1.)*mix(.6+.4*day,.05+.95*day*lit,night),cloud*mix(.20,.34,night));
 float border=texture2D(borderMap,st).a*borders*1.;
 color=mix(color,mix(mix(vec3(.92,.96,1.),vec3(.30,.29,.27),land),vec3(.82,.88,1.),night),border*mix(.42,.30,night));
 vec4 sel=texture2D(highlightMap,st);
 vec3 accent=mix(vec3(1.,.78,.08),vec3(1.,.76,.25),night);
 color=mix(color,mix(vec3(1.,.90,.45),accent,night),sel.r*mix(styleMode>1.5?.10:.30,.16,night));
 color=mix(color,mix(vec3(.23,.36,.99),vec3(1.,.93,.55),night),sel.b*mix(.6,.55,night));
 color=mix(color,accent,sel.g*.97);
 float latitude=asin(clamp(w.y,-1.,1.))*180./PI;
 float longitude=atan(w.x,w.z)*180./PI;
 float parallels=min(abs(latitude),min(abs(abs(latitude)-23.4366),abs(abs(latitude)-66.56)));
 float dash=step(.45,fract(longitude/1.4));
 float reference=(1.-smoothstep(pxDeg*.7,pxDeg*1.6,parallels))*dash;
 float gridLat=abs(mod(latitude+15.,30.)-15.);
 float gridLon=abs(mod(longitude+15.,30.)-15.)*max(.12,cos(latitude*PI/180.));
 float graticule=1.-smoothstep(pxDeg*.4,pxDeg*1.2,min(gridLat,gridLon));
 vec3 gridColor=mix(vec3(1.),vec3(.55,.75,1.),night);
 color=mix(color,gridColor,graticule*mix(.16,.14,night)*grid*viewEdge);
 color=mix(color,mix(vec3(1.),vec3(1.,.82,.55),night),reference*mix(.45,.40,night)*grid*viewEdge);
 return color;
}
void main(){
 vec2 pixel=vec2(uv.x*resolution.x,(1.-uv.y)*resolution.y);
 vec2 p=vec2(pixel.x-center.x,center.y-pixel.y)/radius;
 if(flatMapMode>.5){
  vec2 fp=(pixel-center)/flatScale;
  float X=fp.x,Y=flatCY-fp.y;
  if(abs(Y)>1.3173){gl_FragColor=vec4(background(pixel,p),1.);return;}
  float t=Y/A1;
  for(int i=0;i<6;i++){float t2=t*t,t6=t2*t2*t2;float f=t*(A1+A2*t2+t6*(A3+A4*t2))-Y;float d=A1+3.*A2*t2+t6*(7.*A3+9.*A4*t2);t-=f/d;}
  float t2=t*t,t6=t2*t2*t2,fd=A1+3.*A2*t2+t6*(7.*A3+9.*A4*t2);
  float lam=EM*X*fd/cos(t);
  float px=1./flatScale;
  float edge=abs(lam)-PI;
  if(edge>0.){
   vec3 bg=background(pixel,p);
   float glow=exp(-edge/(px*fd/cos(t))*.08);
   gl_FragColor=vec4(mix(bg,mix(vec3(.55,.70,.95),vec3(.25,.50,1.),night),glow*mix(.35,.45,night)),1.);return;
  }
  float phi=asin(clamp(sin(t)/EM,-1.,1.));
  float lon=flatCenterLon+lam;
  vec3 w=vec3(cos(phi)*sin(lon),sin(phi),cos(phi)*cos(lon));
  vec2 st=vec2(fract(lon/(2.*PI)+.5),.5-phi/PI);
  vec3 color=surfaceColor(w,st,1.,clamp(1.1/(flatScale*.0175*.86),.02,.6));
  float rim=1.-smoothstep(0.,px*10.*fd/cos(t),-edge);
  color=mix(color,mix(vec3(.75,.86,1.),vec3(.45,.65,1.),night),rim*.5);
  gl_FragColor=vec4(color,1.);return;
 }
 float d=length(p);
 vec3 sc=normalize(sunCam+vec3(0.,0.,1e-4));
 if(d>1.){
  vec3 bg=background(pixel,p);
  float sunSide=.5+.5*dot(normalize(p),normalize(sc.xy+vec2(1e-4)))*clamp(1.-sc.z*.6,0.,1.);
  float halo=exp(-(d-1.)*mix(16.,30.,night))*mix(.75,1.,night)*mix(1.,sunSide*1.2,night);
  vec3 atm=mix(vec3(.62,.80,1.),vec3(.25,.55,1.),night);
  float shadow=exp(-(d-1.)*7.)*.07*(1.-night)*smoothstep(-.2,.6,-p.y);
  vec3 outside=mix(bg*(1.-shadow),atm,clamp(halo,0.,1.)*mix(.7,.9,night)*(styleMode>1.5?0.:1.));
  if(styleMode>1.5&&styleMode<2.5){vec3 rc=vec3(.35,.95,.8);outside+=rc*exp(-(d-1.)*22.)*.55;}
  gl_FragColor=vec4(outside,1.);return;
 }
 vec3 n=vec3(p,sqrt(max(0.,1.-dot(p,p))));
 float sy=sin(yaw),cy=cos(yaw),sp=sin(pitch),cp=cos(pitch);
 float wy=cp*n.y+sp*n.z,z1=-sp*n.y+cp*n.z;
 vec3 w=vec3(cy*n.x-sy*z1,wy,sy*n.x+cy*z1);
 vec2 st=vec2(atan(w.x,w.z)/(2.*PI)+.5,.5-asin(clamp(w.y,-1.,1.))/PI);
 float fade=smoothstep(.0,.25,n.z);
 vec3 color=surfaceColor(w,st,fade,clamp(42./radius,.03,.12));
 float land=texture2D(landMap,st).a;
 float sd=dot(w,sunWorld);
 // Atlas: studio key light from the upper left, soft sphere falloff
 float key=clamp(dot(n,normalize(vec3(-.45,.55,.70))),0.,1.);
 vec3 atlasC=color*(styleMode>1.5?(.62+.50*key):(.80+.26*key));
 if(styleMode>1.5&&styleMode<2.5){
  vec3 Lk=normalize(vec3(-.45,.55,.70));float spec=pow(max(dot(reflect(-Lk,n),vec3(0.,0.,1.)),0.),48.);
  atlasC+=vec3(1.)*spec*.45*(1.-land);
  vec3 rc=vec3(.45,1.,.85);
  atlasC+=rc*pow(1.-n.z,3.2)*.75;
 }
 // Night Flight: sun glint on open water and blue forward scattering at the limb
 vec3 r=reflect(-sc,n);
 float glint=pow(max(r.z,0.),70.)*(1.-land)*smoothstep(0.,.2,sd);
 vec3 flightC=color+vec3(1.,.88,.68)*glint*.75;
 color=mix(atlasC,flightC,night);
 float edge=pow(1.-n.z,2.6);
 color=mix(color,mix(vec3(.72,.86,1.),vec3(.30,.60,1.),night),edge*mix(.55,.70*clamp(sd+.55,0.,1.),night)*(styleMode>1.5?0.:1.));
 float limb=smoothstep(.994,1.,d);
 color=mix(color,styleMode>1.5?(vec3(.45,1.,.85)):mix(vec3(.80,.90,1.),vec3(.40,.68,1.),night),limb);
 gl_FragColor=vec4(color,1.);
}`;
function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
function makeTexture(source,unit){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);textures[unit]=t;return t;}
function mapCanvas(width){const c=document.createElement('canvas');c.width=width;c.height=width/2;return c;}
const bordersCanvas=mapCanvas(4096),highlightCanvas=mapCanvas(4096),landCanvas=mapCanvas(4096);
function countryPath(context,c,begin=true){const w=context.canvas.width,h=context.canvas.height;if(begin)context.beginPath();for(const poly of c.rings){for(const ring of poly){for(const shift of [-360,0,360]){ring.forEach(([lon,lat],i)=>{const x=(lon+shift+180)/360*w,y=(90-lat)/180*h;i?context.lineTo(x,y):context.moveTo(x,y);});context.closePath();}}}}
/* China, Taiwan Province, Hong Kong and Macao always highlight together (map-policy). */
const chinaGroup=[byName.get('China'),...countries.filter(c=>c.parent==='China')].filter(Boolean);
function highlightMembers(c){return chinaGroup.includes(c)?chinaGroup:c?[c]:[];}
function updateHighlight(){
 const active=state.hover||state.selected||'',pinned=state.selected&&state.selected!==state.hover?state.selected:'',key=active+'|'+pinned;if(key===lastMask)return;lastMask=key;
 const context=highlightCanvas.getContext('2d');context.clearRect(0,0,4096,2048);context.lineJoin='round';
 const sameGroup=a=>highlightMembers(byName.get(a)).map(c=>c.name).join();
 if(pinned&&state.hover&&sameGroup(pinned)!==sameGroup(state.hover)){context.beginPath();for(const m of highlightMembers(byName.get(pinned)))countryPath(context,m,false);context.strokeStyle='rgb(0,0,255)';context.lineWidth=3.5;context.stroke();}
 const c=byName.get(active);
 if(c){context.globalCompositeOperation='lighter';context.beginPath();for(const m of highlightMembers(c))countryPath(context,m,false);context.fillStyle='rgb(255,0,0)';context.fill('evenodd');context.strokeStyle='rgb(0,255,0)';context.lineWidth=4.6;context.stroke();context.globalCompositeOperation='source-over';}
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,textures[4]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,highlightCanvas);
}

async function init(){
 try{
  gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error(L('当前浏览器无法启用 WebGL，请在 Safari 或 Chrome 中打开。','This browser cannot start WebGL. Please open the map in Safari or Chrome.'));
  program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  for(const n of ['resolution','center','radius','yaw','pitch','night','borders','clouds','grid','flatMapMode','flatScale','flatCY','flatCenterLon','sunWorld','sunCam','dayMap','nightMap','cloudMap','borderMap','highlightMap','landMap','atlasMap','reliefMap','styleMode'])uniforms[n]=gl.getUniformLocation(program,n);
  const imgs=await Promise.all(['day','night','clouds','atlas','relief'].map(key=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(L('本地地球影像加载失败：','Could not load the Earth imagery: ')+key));im.src=window.EARTH_TEXTURES[key];})));
  const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  imgs.forEach((im,i)=>{const unit=i<3?i:i===3?6:7;let source=im;if(im.width>max){source=document.createElement('canvas');source.width=max;source.height=max/2;source.getContext('2d').drawImage(im,0,0,max,max/2);}makeTexture(source,unit);});
  const bc=bordersCanvas.getContext('2d');bc.strokeStyle='#fff';bc.lineWidth=1.1;bc.lineJoin='round';countries.forEach(c=>{countryPath(bc,c);bc.stroke();});
  const lc=landCanvas.getContext('2d');lc.fillStyle='#fff';countries.forEach(c=>{countryPath(lc,c);lc.fill('evenodd');});makeTexture(bordersCanvas,3);makeTexture(highlightCanvas,4);makeTexture(landCanvas,5);
  ['dayMap','nightMap','cloudMap','borderMap','highlightMap','landMap','atlasMap','reliefMap'].forEach((n,i)=>gl.uniform1i(uniforms[n],i));
  state.ready=true;applyChrome();resize();layout(true);if(state.viewMode==='flat'&&innerWidth<=760)state.zoom=state.targetZoom=2.2;state.pitch=constrainPitch(state.pitch);showCountry(byName.get('China'),{pin:true});$('loading').hidden=true;requestDraw();
  setInterval(()=>{if(state.ready){requestDraw();}},30000);
  window.__EARTH_READY__=true;
 }catch(error){perf.errors.push(error.message);$('loading').replaceChildren();const s=document.createElement('span');s.textContent=L('地图暂时无法打开','The map cannot open right now');const m=document.createElement('small');m.textContent=error.message;$('loading').append(s,m);console.error(error);}
}

/* ── sun ── */
function solarSmooth(x){x=clamp(x,0,1);return x*x*(3-2*x);}
/* Subsolar point from the Astronomical Almanac's low-precision formulas (about 0.01°), including the
 * equation of time. `utc` is the apparent solar time at longitude 0, so solar noon is exactly 12:00. */
function sunPosition(now){
 const n=now/86400000-10957.5,L0=280.46+.9856474*n,g=rad(357.528+.9856003*n);
 const lambda=rad(L0+1.915*Math.sin(g)+.02*Math.sin(2*g)),eps=rad(23.439-4e-7*n);
 const ra=deg(Math.atan2(Math.cos(eps)*Math.sin(lambda),Math.cos(lambda))),lat=deg(Math.asin(Math.sin(eps)*Math.sin(lambda)));
 const lon=norm((ra-(280.46062+360.98564737*n))%360);
 return {lon,lat,utc:12-lon/15};
}
function solarTime(){return (state.solarNow??Date.now())+state.solarOffset*3600000;}
const hm=h=>{h=((h%24)+24)%24;let H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H=(H+1)%24;M=0;}return String(H).padStart(2,'0')+':'+String(M).padStart(2,'0');};
const geoV=(lo,la)=>[Math.cos(rad(la))*Math.sin(rad(lo)),Math.sin(rad(la)),Math.cos(rad(la))*Math.cos(rad(lo))];
/* sunrise/sunset in local solar time for a latitude; altitude in degrees (-0.833 for the sun's upper limb) */
function dayInfo(lat,decl,alt=-.833){const c=(Math.sin(rad(alt))-Math.sin(rad(lat))*Math.sin(rad(decl)))/(Math.cos(rad(lat))*Math.cos(rad(decl))+1e-9);
 if(c<=-1)return {polar:'day',len:24};if(c>=1)return {polar:'night',len:0};const H=deg(Math.acos(c))/15;return {rise:12-H,set:12+H,len:2*H,polar:null};}
function solarAt(lon,lat){const sun=state.sun,hour=(sun.utc+lon/15+48)%24,a=geoV(lon,lat),s=state.solar.world||geoV(sun.lon,sun.lat);
 const elevation=deg(Math.asin(clamp(a[0]*s[0]+a[1]*s[1]+a[2]*s[2],-1,1)));
 const phase=elevation>6?'day':elevation>-0.8?(hour<12?'sunrise':'sunset'):elevation>-9?(hour<12?'dawn':'dusk'):'night';
 return {hour,elevation,phase,day:dayInfo(lat,sun.lat),civil:dayInfo(lat,sun.lat,-6)};}
const PHASES={day:['白天','Day'],sunrise:['日出','Sunrise'],sunset:['日落','Sunset'],dawn:['黎明','Dawn'],dusk:['黄昏','Dusk'],night:['夜间','Night']};
const phaseName=k=>L(...PHASES[k]);
const capitalLabelOf=c=>L(c.m.capitalLabelZh||'首都',c.m.capitalLabelEn||'Capital');
const duration=h=>{const m=Math.round(h*60);return Math.floor(m/60)+'h'+String(m%60).padStart(2,'0')+'m';};
/* the point the live readout follows: pointer > pinned capital > view centre */
function probeGeo(){
 if(state.probeScreen){const g=invert(state.probeScreen.x,state.probeScreen.y);if(g)return {lon:g[0],lat:g[1],src:'cursor'};}
 const c=byName.get(state.hover||state.selected);if(c&&c.capital[0])return {lon:c.capital[0].lon,lat:c.capital[0].lat,src:'capital',name:capOf(c.capital[0]),label:capitalLabelOf(c)};
 return {lon:norm(-deg(state.yaw)),lat:deg(state.pitch),src:'center'};}
function updateSolar(){
 const sun=sunPosition(solarTime());state.sun=sun;state.solar.world=geoV(sun.lon,sun.lat);
 const pr=probeGeo();state.probe=pr;const S=solarAt(pr.lon,pr.lat);
 const amount=solarSmooth((S.elevation+9)/17);
 Object.assign(state.solar,{amount,elevation:S.elevation,phase:S.phase,hour:S.hour});
 const spot=pr.src==='cursor'?L('指针处','Pointer'):L('视野中心','View centre'),where=pr.src==='capital'?pr.name:spot;
 setText('solarPhase',phaseName(S.phase)+' · '+hm(S.hour));setText('solarDetails',(state.solarOffset?L('预览 · ','Preview · '):'')+where+L('当地太阳时',' · solar time'));
 $('solarMarker').style.left=(S.hour/24*100).toFixed(2)+'%';if(!solarDragging)$('solarRange').value=S.hour.toFixed(2);$('solarNow').hidden=!state.solarOffset;
 root.style.setProperty('--solar-amount',amount.toFixed(3));
 // live readout
 setText('probeSrc',pr.src==='capital'?pr.name+' · '+pr.label:spot);
 document.querySelector('.probe').classList.toggle('is-cursor',pr.src==='cursor');
 setText('probeTime',hm(S.hour));const pt=$('probeTime');pt.classList.toggle('is-night',S.elevation<-.8);
 setText('probeElev',(S.elevation>=0?'+':'')+S.elevation.toFixed(1)+'°');
 const d=S.day;setText('probeDay',d.polar==='day'?L('极昼 24h','24h, polar day'):d.polar==='night'?L('极夜 0h','0h, polar night'):duration(d.len));
 setText('probeRiseSet',d.polar?'—':hm(d.rise)+' · '+hm(d.set));
 // daylight band follows the latitude: night, civil twilight, day
 const c=S.civil,N='#1b2a5e',T1='#f08a5d',T2='#ffd27a',D='#a9d8f6',DN='#c4e6fb',T3='#ffc76a',T4='#ec6f4c';let g;
 if(d.polar==='day')g=`linear-gradient(90deg,${D},${DN} 50%,${D})`;
 else if(d.polar==='night'){const cr=c.polar?null:c;g=cr?`linear-gradient(90deg,${N} 0%,${N} ${cr.rise/24*100}%,#4a3d6b 50%,${N} ${cr.set/24*100}%,${N} 100%)`:`linear-gradient(90deg,${N},${N})`;}
 else{const p=h=>(clamp(h,0,24)/24*100).toFixed(2)+'%',cr=c.polar==='day'?0:c.rise,cs=c.polar==='day'?24:c.set;
  g=`linear-gradient(90deg,${N} 0%,${N} ${p(cr)},${T1} ${p(d.rise)},${T2} ${p(d.rise+.7)},${D} ${p(d.rise+2)},${DN} 50%,${D} ${p(d.set-2)},${T3} ${p(d.set-.7)},${T4} ${p(d.set)},${N} ${p(cs)},${N} 100%)`;}
 if(g!==textCache.__band){textCache.__band=g;root.style.setProperty('--dayband',g);}
 for(const [id,h,lab] of [['riseMark',d.rise,L('日出 ','Rise ')],['setMark',d.set,L('日落 ','Set ')]]){const m=$(id);if(d.polar){m.style.opacity=0;continue;}m.style.opacity=1;m.style.left=(h/24*100).toFixed(2)+'%';const t=lab+hm(h);if(m.firstChild.textContent!==t)m.firstChild.textContent=t;}
 updateClocks();
 // selected / hovered place: its capital right now
 const cc=byName.get(state.hover||state.selected),live=$('capLive');
 if(cc&&cc.capital[0]){const cap=cc.capital[0],C=solarAt(cap.lon,cap.lat),day=C.elevation>-.8;
  const html=`<span>${capOf(cap)} · ${L('当地太阳时','solar time')}</span><b>${hm(C.hour)}</b><i class="${day?'day':'night'}">${phaseName(C.phase)}</i>`+(C.day.polar?`<span>${C.day.polar==='day'?L('极昼','Polar day'):L('极夜','Polar night')}</span>`:`<span>${L('日出','Sunrise')} <b>${hm(C.day.rise)}</b></span><span>${L('日落','Sunset')} <b>${hm(C.day.set)}</b></span>`)+`<span>${L('太阳高度','Sun height')} <b>${C.elevation.toFixed(0)}°</b></span>`;
  if(textCache.__live!==html){textCache.__live=html;live.innerHTML=html;}live.hidden=false;}else live.hidden=true;
}

/* ── world clock: civil time from the system time-zone database (DST handled by the browser) ── */
const CLOCKS=[['北京','Beijing','Asia/Shanghai',116.40,39.90,'China'],['纽约','New York','America/New_York',-74.01,40.71,'United States of America'],['伦敦','London','Europe/London',-0.13,51.51,'United Kingdom'],['洛杉矶','Los Angeles','America/Los_Angeles',-118.24,34.05,'United States of America'],['德黑兰','Tehran','Asia/Tehran',51.39,35.69,'Iran']];
const clockFmt={};function fmtFor(tz){if(!clockFmt[tz]){try{clockFmt[tz]={t:new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hour12:false}),d:new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}),o:(()=>{try{return new Intl.DateTimeFormat('en-US',{timeZone:tz,timeZoneName:'shortOffset'});}catch{return null;}})()};}catch{clockFmt[tz]=null;}}return clockFmt[tz];}
function buildClocks(){const nav=$('worldClock');const head=el('span','wc-title');head.append(el('b',null,L('时区时间','World clock')),L('夏令时自动 · 点城市前往','Click a city to go'));nav.append(head);
 for(const [zh,en,tz,lon,lat,country] of CLOCKS){const b=el('button','wc-city');b.type='button';b.title=L(zh,en)+' · '+tz+L(' · 点击前往',' · click to go there');
  const name=el('span','wc-name');name.append(el('i'),L(zh,en));const t=el('span','wc-time');b.append(name,t);
  b.onclick=()=>{const c=byName.get(country);if(c){state.hover=null;showCountry(c,{pin:true});}flyTo(lon,lat,Math.max(fz(2.2),state.zoom),900);};nav.append(b);}}
function updateClocks(){const now=solarTime(),nav=$('worldClock');if(!nav.children.length)buildClocks();nav.classList.toggle('preview',!!state.solarOffset);
 const ref=fmtFor('Asia/Shanghai')?.d.format(now);
 CLOCKS.forEach(([zh,en,tz,lon,lat],i)=>{const f=fmtFor(tz),node=nav.children[i+1];if(!f||!node)return;
  const time=f.t.format(now),date=f.d.format(now),off=f.o?(f.o.formatToParts(now).find(p=>p.type==='timeZoneName')?.value||'').replace('GMT','UTC'):'';
  const rel=date===ref?'':date>ref?L('+1天','+1 day'):L('−1天','−1 day'),day=solarAt(lon,lat).elevation>-.8;
  const key=time+off+rel+day;if(node.dataset.k===key)return;node.dataset.k=key;
  node.firstChild.firstChild.className=day?'':'night';
  const t=node.lastChild;t.replaceChildren(time);const sm=el('small',null,off||tz);if(rel)sm.append(' · ',el('em',null,rel));t.append(sm);
  node.setAttribute('aria-label',L(zh,en)+' '+time+(rel?L('（相对北京'+rel+'）',' ('+rel+' from Beijing)'):'')+' '+(off||tz)+(day?L(' 白天',' daytime'):L(' 夜间',' night-time')));});}
const textCache={};function setText(id,t){if(textCache[id]!==t){textCache[id]=t;$(id).textContent=t;}}

/* ── frame ── */
function draw(){const start=performance.now();resize();updateSolar();updateHighlight();
 gl.uniform2f(uniforms.resolution,view.w,view.h);gl.uniform2f(uniforms.center,view.cx,view.cy);gl.uniform1f(uniforms.radius,view.r*state.zoom);gl.uniform1f(uniforms.yaw,state.yaw);gl.uniform1f(uniforms.pitch,state.pitch);
 gl.uniform1f(uniforms.night,styleOf()==='space'?1:0);gl.uniform1f(uniforms.styleMode,styleOf()==='space'?1:2);
 gl.uniform1f(uniforms.borders,state.layers.borders?1:0);gl.uniform1f(uniforms.clouds,state.layers.clouds?1:0);gl.uniform1f(uniforms.grid,state.layers.graticule?1:0);
 gl.uniform1f(uniforms.flatMapMode,state.viewMode==='flat'?1:0);gl.uniform1f(uniforms.flatScale,flatScale());gl.uniform1f(uniforms.flatCY,flatCenterY());gl.uniform1f(uniforms.flatCenterLon,rad(norm(-deg(state.yaw))));
 const s=state.solar.world;gl.uniform3f(uniforms.sunWorld,s[0],s[1],s[2]);const sc=camera(state.sun.lon,state.sun.lat);gl.uniform3f(uniforms.sunCam,sc.x,sc.y,sc.z);
 gl.drawArrays(gl.TRIANGLES,0,6);
 drawLabels();updateReadout();
 perf.cpu.push(performance.now()-start);if(perf.cpu.length>240)perf.cpu.shift();perf.frames++;dirty=false;
}
function requestDraw(){dirty=true;if(!state.frame)state.frame=requestAnimationFrame(tick);}
function tick(time){state.frame=0;const dt=Math.min(32,time-(state.last||time-16.7));state.last=time;let motion=false;
 if(state.focus){const f=state.focus,t=clamp((time-f.start)/f.duration,0,1),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;state.yaw=f.yaw+(f.toYaw-f.yaw)*e;state.zoom=f.zoom+(f.toZoom-f.zoom)*e;state.targetZoom=state.zoom;state.pitch=constrainPitch(f.pitch+(f.toPitch-f.pitch)*e);motion=true;if(t>=1)state.focus=null;}
 else if(!state.drag&&state.pointers.size===0){if(Math.abs(state.vx)+Math.abs(state.vy)>.000012){state.yaw+=state.vx*dt;state.pitch=constrainPitch(state.pitch+state.vy*dt);const damp=Math.exp(-dt/220);state.vx*=damp;state.vy*=damp;motion=true;}else state.vx=state.vy=0;}
 const dz=state.targetZoom-state.zoom;if(Math.abs(dz)>.0004){state.zoom+=dz*(reduce?1:1-Math.exp(-dt/60));state.pitch=constrainPitch(state.pitch);motion=true;}else if(dz){state.zoom=state.targetZoom;motion=true;}
 if(easeLayout(dt))motion=true;
 const quiet=!state.drag&&!state.focus&&Math.abs(state.vx)+Math.abs(state.vy)<.0002;
 if(hoverPending&&time-hoverAt>45&&quiet){hoverAt=time;const pos=hoverPending;hoverPending=null;setHover(pickCountry(pos.x,pos.y));}
 if(state.ready&&(dirty||motion))draw();
 if(motion){perf.intervals.push(dt);if(perf.intervals.length>240)perf.intervals.shift();}
 if(motion||hoverPending)state.frame=requestAnimationFrame(tick);
}

/* ── readouts ── */
function formatCoord(lon,lat){return Math.abs(lat).toFixed(2)+'°'+(lat>=0?'N':'S')+'  '+Math.abs(lon).toFixed(2)+'°'+(lon>=0?'E':'W');}
function updateReadout(){
 {const pr=state.probe||{lon:norm(-deg(state.yaw)),lat:deg(state.pitch)};setText('coordinates',formatCoord(pr.lon,pr.lat));}
 setText('viewScale',viewName(state.viewMode)+' · '+state.zoom.toFixed(1)+'×');
 const pxPerKm=state.viewMode==='flat'?flatScale()*.8616/6371:view.r*state.zoom/6371;
 const target=72/pxPerKm,steps=[50,100,200,250,500,1000,2000,2500,5000],s=steps.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a);
 setText('scaleText',s.toLocaleString('en-US')+' km');$('scaleBar').style.width=Math.round(s*pxPerKm)+'px';
 syncZoomRail();
}

/* ── labels ── */
const FONT='"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const LATIN='-apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif';
function palette(){ const n=true,rel=styleOf()==='relief';return n?{
 country:'#eef3ff',countryActive:rel?'#5ff0cc':'#ffc96e',en:'rgba(190,210,240,.78)',halo:'rgba(2,6,14,.78)',capital:'#ffe4b0',dot:'#ffb547',dotRing:'rgba(4,8,18,.92)',ocean:'#9fc4ff',water:'#8fb6e8',land:'#e8cc98',ref:'rgba(255,210,150,.75)',measure:'#ffb547',oceanHalo:'rgba(2,6,14,.7)',inland:'#9cc0f0'
}:{
 country:'#0b1630',countryActive:'#2b46e6',en:'rgba(11,22,48,.62)',halo:'rgba(255,255,255,.88)',capital:'#0b1630',dot:'#3b5bfd',dotRing:'#ffffff',ocean:'#1f4f86',water:'#2a5d8f',land:'#6d4f22',ref:'rgba(30,70,130,.9)',measure:'#3b5bfd',oceanHalo:'rgba(255,255,255,.85)',inland:'#2c5cc5'};}
function occluders(){const out=[];document.querySelectorAll('[data-occlude]').forEach(el=>{if(el.hidden)return;if(el.classList.contains('masthead')){for(const ch of el.children){const r=ch.getBoundingClientRect();if(r.width)out.push({left:r.left-8,right:r.right+8,top:r.top-8,bottom:r.bottom+8});}return;}const r=el.getBoundingClientRect();if(r.width&&getComputedStyle(el).display!=='none')out.push({left:r.left-8,right:r.right+8,top:r.top-8,bottom:r.bottom+8});});return out;}
function drawLabels(){
 ctx.setTransform(view.dpr,0,0,view.dpr,0,0);ctx.clearRect(0,0,view.w,view.h);
 const Z=effZoom(),P=palette(),boxes=[],blocked=occluders(),globe=state.viewMode!=='flat',R=view.r*state.zoom-2;
 const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 const inside=(x,y)=>x>4&&x<view.w-4&&y>4&&y<view.h-4&&(globe?Math.hypot(x-view.cx,y-view.cy)<R:!!invert(x,y));
 const free=box=>!blocked.some(b=>hit(box,b))&&!boxes.some(b=>hit(box,b))&&inside(box.left,box.top)&&inside(box.right,box.top)&&inside(box.left,box.bottom)&&inside(box.right,box.bottom);
 function measure(zh,en,size,weight,spacing=0){ctx.font=weight+' '+size+'px '+FONT;const a=ctx.measureText(zh).width+zh.length*spacing;let b=0;if(en){ctx.font='500 '+Math.round(size*.62)+'px '+LATIN;b=ctx.measureText(en).width+en.length*.6;}return {a,b,w:Math.max(a,b)};}
 function paint(zh,en,x,y,size,weight,color,enColor,align='center',spacing=0,halo=P.halo){
  ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.strokeStyle=halo;
  ctx.font=weight+' '+size+'px '+FONT;if('letterSpacing' in ctx)ctx.letterSpacing=spacing+'px';ctx.lineWidth=Math.max(2.6,size*.22);ctx.strokeText(zh,x,y);ctx.fillStyle=color;ctx.fillText(zh,x,y);
  if(en){const es=Math.round(size*.62);ctx.font='500 '+es+'px '+LATIN;if('letterSpacing' in ctx)ctx.letterSpacing='.5px';ctx.lineWidth=2.4;ctx.strokeText(en,x,y+es+3);ctx.fillStyle=enColor||P.en;ctx.fillText(en,x,y+es+3);}
  if('letterSpacing' in ctx)ctx.letterSpacing='0px';
 }
 // anchored label at a point, centred
 function text(zh,en,lon,lat,{size=12,weight=600,color=P.country,enColor,country=null,spacing=0,dy=0,alt=false,avoid=null,halo=P.halo}={}){
  if(isEn()){if(!en)return false;zh=en;en='';spacing=Math.min(spacing,2);}
  const p=project(lon,lat);if(p.z<.18)return false;const m=measure(zh,en,size,weight,spacing);const h=size+(en?Math.round(size*.62)+4:0);
  let tries=alt?[[0,dy],[0,dy-h-4],[0,dy+h*.7],[m.w*.6+6,dy],[-m.w*.6-6,dy],[0,dy-h*1.9]]:[[0,dy]];
  if(alt&&avoid&&avoid.right-avoid.left<m.w*1.2){const cy=(avoid.top+avoid.bottom)/2-p.y+size*.35;const mid=(avoid.left+avoid.right)/2-p.x; // right, below, above, then left, so an island's name stays off the neighbouring mainland
   tries=[[avoid.right-p.x+m.w/2+10,cy],[mid,avoid.bottom-p.y+size+6],[mid,avoid.top-p.y-h+size*.6],[avoid.left-p.x-m.w/2-10,cy],...tries];}
  for(const [ox,oy] of tries){const box={left:p.x+ox-m.w/2-3,right:p.x+ox+m.w/2+3,top:p.y-size*.86+oy-2,bottom:p.y-size*.86+oy+h+3};
   if(!free(box))continue;box.country=country;boxes.push(box);paint(zh,en,p.x+ox,p.y+oy,size,weight,color,enColor,'center',spacing,halo);return true;}
  return false;
 }
 // capital: dot reserved first, label tries right/left/above/below
 const dots=[];
 const selected=byName.get(state.selected),hover=byName.get(state.hover);
 const activeSet=new Set([selected,hover].filter(Boolean).flatMap(c=>highlightMembers(c)));
 if(state.layers.capitals)for(const c of countryOrder){const active=activeSet.has(c);if(!active&&Z<(c.area<.2?2.6:1.35))continue;
  for(const cap of c.capital){const p=project(cap.lon,cap.lat);if(p.z<.15||!inside(p.x,p.y))continue;if(blocked.some(b=>p.x>b.left&&p.x<b.right&&p.y>b.top&&p.y<b.bottom))continue;
   const r=active?4:2.6;dots.push({c,cap,p,r,active});boxes.push({left:p.x-r-1,right:p.x+r+1,top:p.y-r-1,bottom:p.y+r+1,country:c.name});}}
 function capLabel(d){const main=capOf(d.cap),sub=!isEn()&&d.active?d.cap.en:'';const size=d.active?13:11,weight=d.active?600:500,m=measure(main,sub,size,weight),h=size+(sub?12:0),g=d.r+4;
  const cands=[[d.p.x+g,d.p.y+size*.36,'left'],[d.p.x-g,d.p.y+size*.36,'right'],[d.p.x,d.p.y-g-(sub?13:1),'center'],[d.p.x,d.p.y+g+size,'center']];
  for(const [x,y,al] of cands){const l=al==='left'?x:al==='right'?x-m.w:x-m.w/2;const box={left:l-2,right:l+m.w+2,top:y-size*.9,bottom:y-size*.9+h+2};if(free(box)){boxes.push(box);
   ctx.textAlign=al;ctx.lineJoin='round';ctx.strokeStyle=P.halo;ctx.font=weight+' '+size+'px '+FONT;ctx.lineWidth=3;ctx.strokeText(main,x,y);ctx.fillStyle=P.capital;ctx.fillText(main,x,y);
   if(sub){ctx.font='500 10px '+LATIN;ctx.lineWidth=2.4;ctx.strokeText(sub,x,y+12);ctx.fillStyle=P.en;ctx.fillText(sub,x,y+12);}return true;}}return false;}
 if(state.layers.borders)drawLines(P);
 if(state.layers.solar)for(const b of drawSolar(P,free))boxes.push(b);
 // 1. active countries and their capitals first (selected object has priority)
 if(state.layers.countries)for(const c of [hover,selected,...activeSet]){if(!c||c._done)continue;c._done=true;text(c.zh,c.en,...c.anchor,{size:c===hover||c===selected?20:16,weight:700,color:P.countryActive,country:c.name,spacing:1,alt:true,avoid:c.area<30?screenBox(c):null});}
 for(const c of countries)c._done=false;
 for(const d of dots)if(d.active)capLabel(d);
 // 2. oceans
 if(state.layers.oceans)for(const [lon,lat,zh,en] of oceans)text(zh,en,lon,lat,{size:15,weight:500,color:P.ocean,enColor:P.ocean,spacing:7,halo:P.oceanHalo});
 // 3. countries by size with progressive density
 if(state.layers.countries)for(const c of countryOrder){if(activeSet.has(c))continue;
  if(Z<1.5&&c.area<26)continue;if(Z<2.2&&c.area<4)continue;if(Z<3.2&&c.area<.6)continue;if(Z<4&&c.area<.03)continue;
  const big=c.area>450;text(c.zh,isEn()||(big&&Z>1.15)||Z>1.9?c.en:'',...c.anchor,{size:big?15:c.area>60?13:12,weight:500,country:c.name});}
 // 4. other capitals
 if(Z>1.6)for(const d of dots)if(!d.active)capLabel(d);
 // 5. geography at close range
 // Kashmir needs these notes on maps larger than 1:25,000,000
 if(state.layers.borders&&LINES.ceasefire&&Z>3.4)for(const at of [[75.6,34.75],[74.2,32.1],[78.2,35.9]])if(text('印巴停火线',isEn()?'Ceasefire line':'',...at,{size:10.5,weight:500,color:P.inland}))break;
 if(state.layers.borders&&LINES.ceasefire&&Z>3.4)for(const [zh,en,lon,lat] of [['（巴基斯坦实际控制区）','(Pakistan-controlled)',74.3,36],['（印度实际控制区）','(India-controlled)',76.6,33.3]])text(zh,isEn()?en:'',lon,lat,{size:10.5,weight:500,color:P.inland});
 if(state.layers.geography&&Z>1.55)for(const [kind,items] of Object.entries(window.GEOGRAPHY_LABELS||{})){if(kind==='continents')continue;if(kind==='islets'){for(const [zh,en,lon,lat] of items){const p=project(lon,lat);if(p.z<.18||!inside(p.x,p.y)||blocked.some(b=>p.x>b.left&&p.x<b.right&&p.y>b.top&&p.y<b.bottom))continue;ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,Math.PI*2);ctx.fillStyle=P.country;ctx.fill();for(const dy of [15,-13])if(text(zh,isEn()?en:'',lon,lat,{size:10.5,weight:500,color:P.inland,dy,halo:P.oceanHalo}))break;}continue;}const landish=kind==='landforms'||kind==='peninsulas',sea=kind==='waters'||kind==='straits'||kind==='bays';for(const [zh,en,lon,lat] of items)text(zh,isEn()?en:'',lon,lat,{size:11,weight:500,color:landish?P.land:sea?P.water:P.inland,spacing:landish?2:1,halo:sea?P.oceanHalo:P.halo});}
 if(state.layers.geography&&Z<=1.55&&state.layers.countries===false)for(const [zh,en,lon,lat] of (window.GEOGRAPHY_LABELS?.continents||[]))text(zh,isEn()?en:'',lon,lat,{size:14,weight:600,spacing:4});
 // 6. reference lines
 if(state.layers.graticule){const lon=globe?norm(-deg(state.yaw)-38/state.zoom):norm(-deg(state.yaw)-(view.w*.28)/flatScale()*57.3*.9);
  for(const [lat,zh,en] of [[0,'赤道','Equator'],[23.4366,'北回归线','Tropic of Cancer'],[-23.4366,'南回归线','Tropic of Capricorn'],[66.56,'北极圈','Arctic Circle'],[-66.56,'南极圈','Antarctic Circle']])text(zh,en,lon,lat,{size:10,weight:500,color:P.ref,enColor:P.ref,dy:-4,halo:P.oceanHalo});}
 if(globe&&Math.abs(deg(state.pitch))>55)text(state.pitch>0?'北极点':'南极点',state.pitch>0?'North Pole':'South Pole',0,state.pitch>0?90:-90,{size:12,weight:600});
 // dots drawn last so nothing paints over them
 for(const d of dots){ctx.beginPath();ctx.arc(d.p.x,d.p.y,d.r+1.4,0,Math.PI*2);ctx.fillStyle=P.dotRing;ctx.fill();ctx.beginPath();
  if(d.c.provincial){ctx.arc(d.p.x,d.p.y,d.r,0,Math.PI*2);ctx.fillStyle=P.dot;ctx.fill();}
  else{ctx.arc(d.p.x,d.p.y,d.r,0,Math.PI*2);ctx.fillStyle=P.dot;ctx.fill();ctx.beginPath();ctx.arc(d.p.x,d.p.y,Math.max(1,d.r*.42),0,Math.PI*2);ctx.fillStyle=P.dotRing;ctx.fill();}}
 drawMeasure(P);
 window.__MAP_LABEL_AUDIT__={placed:boxes.length,boxes,zoom:state.zoom,dots:dots.length};
}
/* dashed lines that are not country outlines: South China Sea dashes, India–Pakistan ceasefire line */
function drawLines(P){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const [lines,dash,width] of [[LINES.dashes,[],2.2],[LINES.ceasefire,[4,4],1.5]])for(const line of lines||[]){ctx.beginPath();let open=false;for(const [lon,lat] of line){const p=project(lon,lat);if(p.z<=.02){open=false;continue;}open?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);open=true;}
  ctx.setLineDash(dash);ctx.strokeStyle=P.halo;ctx.lineWidth=width+1.6;ctx.stroke();ctx.strokeStyle='rgba(235,242,255,.88)';ctx.lineWidth=width;ctx.stroke();}
 ctx.restore();}
function screenBox(c){const k=c.rings.map(r=>area(r[0])).reduce((bi,a,i,arr)=>a>arr[bi]?i:bi,0),b=c.boxes[k];let l=Infinity,r=-Infinity,t=Infinity,btm=-Infinity;for(const [lo,la] of [[b[0],b[2]],[b[0],b[3]],[b[1],b[2]],[b[1],b[3]],[(b[0]+b[1])/2,b[2]],[(b[0]+b[1])/2,b[3]]]){const q=project(norm(lo),la);if(q.z<=0)return null;l=Math.min(l,q.x);r=Math.max(r,q.x);t=Math.min(t,q.y);btm=Math.max(btm,q.y);}return {left:l,right:r,top:t,bottom:btm};}
/* terminator (dawn / dusk lines), subsolar point and the live probe */
function drawSolar(P,free=()=>true){
 const out=[];const sun=state.sun;if(!sun)return out;const s=geoV(sun.lon,sun.lat),night=state.theme==='night-flight',globe=state.viewMode!=='flat';
 let e1=Math.abs(s[1])<.9?[0,1,0]:[1,0,0];const dot=e1[0]*s[0]+e1[1]*s[1]+e1[2]*s[2];e1=e1.map((v,i)=>v-dot*s[i]);const l1=Math.hypot(...e1);e1=e1.map(v=>v/l1);
 const e2=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]];
 const toGeo=v=>[deg(Math.atan2(v[0],v[2])),deg(Math.asin(clamp(v[1],-1,1)))];
 // dawn side: points where local solar time < 12, i.e. west of the subsolar meridian
 const segs={dawn:[],dusk:[]};let cur=null,curKind=null,prev=null;
 for(let i=0;i<=360;i++){const t=rad(i),v=e1.map((x,k)=>x*Math.cos(t)+e2[k]*Math.sin(t)),[lo,la]=toGeo(v),p=project(lo,la);
  const kind=norm(lo-sun.lon)<0?'dawn':'dusk',vis=p.z>.02&&(!prev||Math.hypot(p.x-prev.x,p.y-prev.y)<view.w*.3);
  if(!vis||kind!==curKind){if(cur&&cur.length>1)segs[curKind].push(cur);cur=null;}
  if(p.z>.02){if(!cur){cur=[];curKind=kind;}cur.push([p.x,p.y,lo,la]);}prev=p.z>.02?p:null;}
 if(cur&&cur.length>1)segs[curKind].push(cur);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const colors={dawn:night?'rgba(255,170,200,.95)':'rgba(236,110,150,.9)',dusk:night?'rgba(255,175,90,.95)':'rgba(236,120,40,.9)'};
 for(const kind of ['dawn','dusk'])for(const seg of segs[kind]){
  ctx.beginPath();seg.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=colors[kind];ctx.shadowColor=colors[kind];ctx.shadowBlur=night?10:6;ctx.lineWidth=night?1.8:1.6;ctx.setLineDash([]);ctx.stroke();ctx.shadowBlur=0;}
 // labels near the middle of the longest visible segment of each line
 const label=(zh,en,kind)=>{const txt=L(zh,en);const seg=segs[kind].sort((a,b)=>b.length-a.length)[0];if(!seg||seg.length<12)return;ctx.font='600 11px '+FONT;const lw=ctx.measureText(txt).width;let x,y;
  for(const f of [.5,.42,.58,.34,.66,.26,.74,.18,.82]){const q=seg[Math.floor(seg.length*f)];if(free({left:q[0]-lw/2-3,right:q[0]+lw/2+3,top:q[1]-21,bottom:q[1]-3})){[x,y]=q;break;}}if(x===undefined)return;
  ctx.font='600 11px '+FONT;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle=night?'rgba(2,6,14,.8)':'rgba(255,255,255,.92)';ctx.strokeText(txt,x,y-8);ctx.fillStyle=colors[kind];ctx.fillText(txt,x,y-8);const w=ctx.measureText(txt).width;out.push({left:x-w/2-3,right:x+w/2+3,top:y-21,bottom:y-3});};
 label('晨线','Dawn','dawn');label('昏线','Dusk','dusk');
 // subsolar point
 const sp=project(sun.lon,sun.lat);
 if(sp.z>.05){const t=performance.now()/1000;ctx.save();ctx.translate(sp.x,sp.y);
  const g=ctx.createRadialGradient(0,0,0,0,0,26);g.addColorStop(0,'rgba(255,214,110,.9)');g.addColorStop(1,'rgba(255,190,70,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,26,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,170,40,.95)';ctx.lineWidth=1.6;for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*10,Math.sin(a)*10);ctx.lineTo(Math.cos(a)*15,Math.sin(a)*15);ctx.stroke();}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,6.5,0,7);ctx.fill();ctx.fillStyle='#ffb02e';ctx.beginPath();ctx.arc(0,0,4.5,0,7);ctx.fill();ctx.restore();
  ctx.font='600 11px '+FONT;ctx.textAlign='left';ctx.lineWidth=3;ctx.strokeStyle=night?'rgba(2,6,14,.8)':'rgba(255,255,255,.92)';const lt=L('太阳直射点 ','Sun overhead ')+Math.abs(sun.lat).toFixed(1)+'°'+(sun.lat>=0?'N':'S');const ltw=ctx.measureText(lt).width;if(free({left:sp.x+16,right:sp.x+20+ltw,top:sp.y-9,bottom:sp.y+8})){ctx.strokeText(lt,sp.x+18,sp.y+4);ctx.fillStyle=night?'#ffd58c':'#9a5a00';ctx.fillText(lt,sp.x+18,sp.y+4);}out.push({left:sp.x-16,right:sp.x+22+ctx.measureText(lt).width,top:sp.y-16,bottom:sp.y+16});}
 // live probe: reticle + great-circle arc toward the sun (its length is 90° minus the sun's elevation)
 const pr=state.probe;
 if(pr&&pr.src==='cursor'){const p=project(pr.lon,pr.lat);if(p.z>0){
  const a=geoV(pr.lon,pr.lat),om=Math.acos(clamp(a[0]*s[0]+a[1]*s[1]+a[2]*s[2],-1,1));
  ctx.beginPath();let open=false,pv=null;for(let i=0;i<=60;i++){const t=i/60,sn=Math.sin(om),v=sn<1e-6?a:a.map((x,k)=>(x*Math.sin((1-t)*om)+s[k]*Math.sin(t*om))/sn),[lo,la]=toGeo(v),q=project(lo,la);
   if(q.z<=.02||(pv&&Math.hypot(q.x-pv.x,q.y-pv.y)>view.w*.3)){open=false;pv=null;continue;}open?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);open=true;pv=q;}
  ctx.setLineDash([2,5]);ctx.strokeStyle=night?'rgba(255,200,120,.6)':'rgba(220,130,30,.55)';ctx.lineWidth=1.4;ctx.stroke();ctx.setLineDash([]);
  const el=state.solar.elevation,day=el>-.8,col=day?(night?'#ffc96e':'#e08a00'):(night?'#9fb4ff':'#4f5fd0');
  const t=performance.now()/600;ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,11,0,7);ctx.stroke();
  ctx.globalAlpha=.35+.25*Math.sin(t);ctx.beginPath();ctx.arc(p.x,p.y,16,0,7);ctx.stroke();ctx.globalAlpha=1;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ctx.beginPath();ctx.moveTo(p.x+dx*13,p.y+dy*13);ctx.lineTo(p.x+dx*19,p.y+dy*19);ctx.stroke();}
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(p.x,p.y,2.2,0,7);ctx.fill();
  const txt=hm(state.solar.hour)+'  '+(el>=0?'+':'')+el.toFixed(0)+'°';ctx.font='600 11px '+LATIN;ctx.textAlign='left';ctx.lineWidth=3;ctx.strokeStyle=night?'rgba(2,6,14,.85)':'rgba(255,255,255,.95)';ctx.strokeText(txt,p.x+22,p.y-10);ctx.fillStyle=col;ctx.fillText(txt,p.x+22,p.y-10);}}
 ctx.restore();return out;
}
function geoVec(lon,lat){return [Math.cos(rad(lat))*Math.sin(rad(lon)),Math.sin(rad(lat)),Math.cos(rad(lat))*Math.cos(rad(lon))];}
function gcDistance(a,b){const va=geoVec(...a),vb=geoVec(...b);return 6371*Math.acos(clamp(va.reduce((s,v,i)=>s+v*vb[i],0),-1,1));}
function drawMeasure(P){
 const pts=state.measurePoints;if(!pts.length)return;ctx.save();ctx.strokeStyle=P.measure;ctx.fillStyle=P.measure;ctx.lineWidth=2.2;ctx.lineCap='round';
 if(pts.length===2){const [a,b]=pts,va=geoVec(...a),vb=geoVec(...b),om=Math.acos(clamp(va.reduce((s,v,i)=>s+v*vb[i],0),-1,1));ctx.setLineDash([7,5]);ctx.beginPath();let open=false,prev=null;
  for(let i=0;i<=160;i++){const t=i/160,sn=Math.sin(om),v=sn<1e-6?va:va.map((x,j)=>(x*Math.sin((1-t)*om)+vb[j]*Math.sin(t*om))/sn),p=project(deg(Math.atan2(v[0],v[2])),deg(Math.asin(clamp(v[1],-1,1))));
   if(p.z<=0||(prev&&Math.hypot(p.x-prev.x,p.y-prev.y)>view.w*.4)){open=false;}if(p.z>0){open?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);open=true;}prev=p.z>0?p:null;}
  ctx.stroke();ctx.setLineDash([]);}
 pts.forEach((pt,i)=>{const p=project(...pt);if(p.z<=0)return;ctx.beginPath();ctx.arc(p.x,p.y,6,0,Math.PI*2);ctx.fillStyle=palette().dotRing;ctx.fill();ctx.lineWidth=2.4;ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,Math.PI*2);ctx.fillStyle=P.measure;ctx.fill();
  ctx.font='600 11px '+LATIN;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle=palette().halo;ctx.strokeText(i?'B':'A',p.x,p.y-11);ctx.fillText(i?'B':'A',p.x,p.y-11);ctx.strokeStyle=P.measure;});
 ctx.restore();
}

/* ── inspector ── */
function locationFor(c){return L(c.m.regionZh,c.m.regionEn);}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
let shown=null;
function renderInspector(c,mode){
 const insp=$('inspector');
 if(!c){insp.classList.add('empty');insp.classList.remove('is-hover');$('inspEmpty').hidden=false;setText('inspState',L('探索','Explore'));shown=null;layoutDirty=true;requestDraw();return;}
 const was=insp.classList.contains('empty');insp.classList.remove('empty');$('inspEmpty').hidden=true;if(was)layoutDirty=true;
 insp.classList.toggle('is-hover',mode==='hover');
 setText('inspState',mode==='hover'?L('悬停预览','Preview'):L('已选定','Pinned'));
 if(shown===c.name)return;shown=c.name;
 insp.classList.remove('swap');void insp.offsetWidth;if(!reduce)insp.classList.add('swap');
 // every field is rewritten so nothing from the previous place survives
 // The Chinese version keeps the English name underneath as a reference; the English version shows English only.
 const sub=t=>!isEn()&&t?[el('small',null,t)]:[];
 $('panelFlag').textContent=c.flag;$('panelName').textContent=nameOf(c);$('panelEnglish').textContent=isEn()?'':c.en;$('panelName').classList.toggle('long',nameOf(c).length>(isEn()?14:8));
 $('entityKind').textContent=L(c.m.entityTypeZh||'国家',c.m.entityTypeEn||'Country');
 const label=capitalLabelOf(c);$('capitalLabel').textContent=label;
 const cv=$('capitalValue');cv.replaceChildren();cv.classList.toggle('multi',c.capital.length>1);
 if(c.capital.length)for(const cap of c.capital){const line=el('div');line.append(capOf(cap));if(cap.roleZh)line.append(el('span','role',L(cap.roleZh,cap.roleEn)));line.append(...sub(cap.en));cv.append(line);}else cv.textContent=L('不适用','Not applicable');
 const sov=c.p.sovereignZh?L(c.p.sovereignZh,c.p.sovereignEn):c.m.sovereignZh?L(c.m.sovereignZh,c.m.sovereignEn):'';$('sovereignRow').hidden=!sov;$('sovereignValue').textContent=sov;
 $('locationValue').textContent=locationFor(c);
 $('capitalCoordinates').textContent=c.capital.length?formatCoord(c.capital[0].lon,c.capital[0].lat):L('不适用','Not applicable');
 $('panelCopy').textContent=L(copy[c.name]||c.zh+' · '+c.m.regionZh+'。放大可查看首都与地理标注，点击邻近地区可继续探索。',copyEn[c.name]||c.en+' · '+c.m.regionEn+'. Zoom in for the capital and physical features, or click a neighbour to keep exploring.');
 const note=L(c.m.statusNoteZh||'',c.m.statusNoteEn||'');$('panelNote').textContent=note;$('panelNote').hidden=!note;
 $('mapA11yStatus').textContent=(mode==='hover'?L('指向 ','Pointing at '):L('已选择 ','Selected '))+nameOf(c)+L('，',', ')+label+(c.capital[0]?' '+capOf(c.capital[0]):'');
}
function showCountry(c,{pin=true}={}){if(!c)return;if(pin){state.selected=c.name;if(recent[0]!==c.name){recent.unshift(c.name);recent.length=Math.min(recent.length,6);}}renderInspector(c,pin?'pinned':'hover');requestDraw();}
function setHover(c){const name=c?c.name:null;if(name===state.hover)return;state.hover=name;
 if(c&&c.name!==state.selected)renderInspector(c,'hover');else renderInspector(byName.get(state.selected)||null,'pinned');dirty=true;requestDraw();}
function stop(){state.focus=null;state.vx=state.vy=0;state.last=performance.now();}
function flyTo(lon,lat,zoom,duration=900){stop();const to=-rad(lon);const delta=Math.atan2(Math.sin(to-state.yaw),Math.cos(to-state.yaw));
 const saveZoom=state.zoom;state.zoom=zoom;const tp=constrainPitch(rad(clamp(lat,-85,85)));state.zoom=saveZoom;
 state.focus={start:performance.now(),duration:reduce?1:duration,yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,toYaw:state.yaw+delta,toPitch:tp,toZoom:zoom};requestDraw();}
function focusCountry(c,zoom){if(!c)return;state.hover=null;showCountry(c,{pin:true});const z=zoom??clamp(c.area>800?1.25:c.area>100?1.8:c.area>10?2.6:c.area>.3?3.4:5,1,5);flyTo(c.anchor[0],c.anchor[1],fz(z));}
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2200);}

/* ── picking ── */
function pickCountry(x,y){
 const label=(window.__MAP_LABEL_AUDIT__?.boxes||[]).find(b=>b.country&&x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom);
 const geo=invert(x,y),under=geo?countryAt(...geo):null;
 if(under)return under;
 if(label)return byName.get(label.country);
 return null;
}
function onPick(x,y){const point=invert(x,y);if(!point)return;
 if(state.measure){addMeasurePoint(point);return;}
 const c=pickCountry(x,y);if(c){state.hover=null;showCountry(c,{pin:true});}
}
function addMeasurePoint(point){if(state.measurePoints.length===2)state.measurePoints=[];state.measurePoints.push(point);updateMeasureChip();requestDraw();}
function updateMeasureChip(){const chip=$('measureStatus');chip.replaceChildren();
 if(!state.measure&&!state.measurePoints.length){chip.hidden=true;return;}chip.hidden=false;
 const pts=state.measurePoints;
 if(pts.length<2)chip.append(el('span',null,pts.length?L('已标记起点 A，点击地图放置终点 B','Start A is set. Click the map to place end B'):L('测距：点击地图放置起点 A','Measure: click the map to place start A')));
 else{const km=gcDistance(...pts);chip.append(el('span',null,L('大圆距离','Great-circle distance')),el('b',null,Math.round(km).toLocaleString('en-US')+' km'),el('span',null,'≈ '+Math.round(km*.621371).toLocaleString('en-US')+' mi'));}
 const clear=el('button',null,pts.length?L('清除','Clear'):L('退出','Exit'));clear.type='button';clear.onclick=()=>{if(pts.length){state.measurePoints=[];updateMeasureChip();requestDraw();}else setMeasure(false);};chip.append(clear);
}
function setMeasure(on){state.measure=on;if(!on)state.measurePoints=[];$('measureButton').setAttribute('aria-pressed',String(on));canvas.classList.toggle('measuring',on);updateMeasureChip();requestDraw();}

/* ── pointer & gestures ── */
const hint=$('hint');let hinted=false;function dismissHint(){if(!hinted){hinted=true;hint.classList.add('gone');}}
setTimeout(dismissHint,9000);
let lastTap=0;
canvas.addEventListener('pointerdown',e=>{stop();state.probeScreen={x:e.clientX,y:e.clientY};dismissHint();hoverPending=null;try{canvas.setPointerCapture(e.pointerId);}catch{}state.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const ps=[...state.pointers.values()];
 if(ps.length===2){state.drag={pinch:true,distance:Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y),zoom:state.zoom,moved:true};}
 else state.drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,time:e.timeStamp,moved:false,type:e.pointerType};
 canvas.classList.add('dragging');requestDraw();});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'||state.pointers.has(e.pointerId)){state.probeScreen={x:e.clientX,y:e.clientY};requestDraw();}
 if(!state.pointers.has(e.pointerId)){if(e.pointerType==='mouse'){hoverPending={x:e.clientX,y:e.clientY};requestDraw();}return;}
 state.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const d=state.drag;if(!d)return;
 if(state.pointers.size>=2){const ps=[...state.pointers.values()],distance=Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y);if(d.pinch){state.zoom=state.targetZoom=clamp(d.zoom*distance/Math.max(1,d.distance),minZ(),maxZ());state.pitch=constrainPitch(state.pitch);}requestDraw();return;}
 if(d.pinch)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y,dt=Math.max(6,e.timeStamp-d.time);
 let k;if(state.viewMode==='flat'){const s=flatScale(),geo=invert(e.clientX,e.clientY);const cosT=geo?Math.cos(Math.asin(EM*Math.sin(rad(geo[1])))):1;k=1/(s*.8616*Math.max(.55,cosT));}else k=1/(view.r*state.zoom);
 const ky=state.viewMode==='flat'?1/(flatScale()*1.25):k;
 if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>4)d.moved=true;
 if(d.moved){state.yaw+=dx*k;state.pitch=constrainPitch(state.pitch+dy*ky);
  const nvx=clamp(dx*k/dt,-.003,.003),nvy=clamp(dy*ky/dt,-.0025,.0025);state.vx=state.vx*.35+nvx*.65;state.vy=state.vy*.35+nvy*.65;}
 d.x=e.clientX;d.y=e.clientY;d.time=e.timeStamp;requestDraw();
});
function endPointer(e){const d=state.drag;state.pointers.delete(e.pointerId);
 if(state.pointers.size){const p=[...state.pointers.values()][0];state.drag={x:p.x,y:p.y,sx:p.x,sy:p.y,time:e.timeStamp,moved:true};state.vx=state.vy=0;return;}
 if(d&&!d.moved&&e.type==='pointerup'){
  const now=e.timeStamp;if(d.type!=='mouse'&&now-lastTap<320){lastTap=0;doubleAt(e.clientX,e.clientY);}else{lastTap=now;onPick(e.clientX,e.clientY);}
 }
 if(reduce||!d||e.type!=='pointerup'||e.timeStamp-d.time>70||d.pinch)state.vx=state.vy=0;
 state.drag=null;canvas.classList.remove('dragging');requestDraw();}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('pointerleave',e=>{if(!state.drag&&e.pointerType==='mouse'){hoverPending=null;state.probeScreen=null;setHover(null);requestDraw();}});
function doubleAt(x,y){const p=invert(x,y);if(!p)return;const c=countryAt(...p);if(c){state.hover=null;showCountry(c,{pin:true});}flyTo(p[0],p[1],clamp(state.zoom*1.7,1,maxZ()),650);}
canvas.addEventListener('dblclick',e=>{if(state.measure)return;doubleAt(e.clientX,e.clientY);});
canvas.addEventListener('wheel',e=>{e.preventDefault();state.focus=null;dismissHint();
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.h:1);
 state.targetZoom=clamp(state.targetZoom*Math.exp(-clamp(delta,-120,120)*(e.ctrlKey?.011:.0028)),minZ(),maxZ());
 hoverPending={x:e.clientX,y:e.clientY};requestDraw();},{passive:false});
function zoomBy(f){stop();state.targetZoom=clamp(state.targetZoom*f,minZ(),maxZ());requestDraw();}

/* ── chrome: theme, projection ── */
function snapshotFade(){if(reduce||!state.ready)return;draw();const f=fadeCanvas.getContext('2d');f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,fadeCanvas.width,fadeCanvas.height);f.drawImage(canvas,0,0);f.drawImage(labelCanvas,0,0);fadeCanvas.className='on';requestAnimationFrame(()=>requestAnimationFrame(()=>{fadeCanvas.className='out';}));}
const themeName=t=>t==='night-flight'?L('太空实景','Space'):L('立体沙盘','Relief'),viewName=v=>v==='flat'?L('等积平面','Equal Earth map'):L('三维地球','3D globe');
function applyChrome(){
 root.dataset.theme=state.theme;root.dataset.view=state.viewMode;root.dataset.style=styleOf();
 for(const b of document.querySelectorAll('[data-theme-set]'))b.setAttribute('aria-pressed',String(b.dataset.themeSet===state.theme));
 for(const b of document.querySelectorAll('[data-view-set]'))b.setAttribute('aria-pressed',String(b.dataset.viewSet===state.viewMode));
 const n=state.theme==='night-flight';$('themeMobile').querySelector('use').setAttribute('href',n?'#i-sun':'#i-moon');$('themeMobile').setAttribute('aria-label',n?L('切换到立体沙盘','Switch to Relief'):L('切换到太空实景','Switch to Space'));
 $('viewMobile').querySelector('use').setAttribute('href',state.viewMode==='flat'?'#i-globe':'#i-map');$('viewMobile').setAttribute('aria-label',state.viewMode==='flat'?L('切换到三维地球','Switch to globe'):L('切换到等积平面','Switch to flat map'));
 const look=themeName(state.theme),projection=viewName(state.viewMode);document.title=look+' · '+L('地球视野','Earth Vision');$('comboTheme').textContent=look;$('comboView').textContent=projection;
 const lb=$('langButton'),other=L('Switch to English','切换到中文');lb.textContent=L('EN','中文');lb.lang=L('en','zh-CN');lb.title=other;lb.setAttribute('aria-label',other);
 try{const u=new URL(location.href);u.searchParams.set('theme',state.theme);u.searchParams.set('view',state.viewMode);window.history.replaceState(null,'',u);}catch{}
}
function setTheme(t){if(t===state.theme)return;snapshotFade();state.theme=t;applyChrome();persist();lastMask='';requestDraw();toast(themeName(t));}
function setViewMode(mode){if(mode===state.viewMode)return;snapshotFade();stop();
 // keep the centre and the on-screen scale (px per radian at the centre)
 const before=state.viewMode==='flat'?flatScale()*.8616:view.r*state.zoom;
 state.viewMode=mode;applyChrome();layout(true);
 if(mode==='flat'){state.zoom=state.targetZoom=clamp(before/(flatBase()*.8616),1,maxZ());}
 else{state.zoom=state.targetZoom=clamp(before/view.r,.72,5);}
 state.pitch=constrainPitch(state.pitch);persist();requestDraw();toast(viewName(mode));}
document.querySelectorAll('[data-theme-set]').forEach(b=>b.onclick=()=>setTheme(b.dataset.themeSet));
document.querySelectorAll('[data-view-set]').forEach(b=>b.onclick=()=>setViewMode(b.dataset.viewSet));
$('themeMobile').onclick=()=>setTheme(state.theme==='night-flight'?'atlas':'night-flight');
$('viewMobile').onclick=()=>setViewMode(state.viewMode==='flat'?'globe':'flat');

/* ── dock & popovers ── */
$('zoomIn').onclick=()=>zoomBy(1.4);$('zoomOut').onclick=()=>zoomBy(1/1.4);
const homeZoom=()=>state.viewMode==='flat'?(innerWidth<=760?2.2:1):HOME.zoom;
$('resetView').onclick=()=>{state.hover=null;flyTo(HOME.lon,HOME.lat,homeZoom(),800);};
$('northButton').onclick=()=>{stop();flyTo(norm(-deg(state.yaw)),state.viewMode==='flat'?0:HOME.lat,state.zoom,500);};
$('closePanel').onclick=()=>{state.selected=null;state.hover=null;renderInspector(null);requestDraw();};
$('focusCountry').onclick=()=>focusCountry(byName.get(state.hover||state.selected));
$('measureFrom').onclick=()=>{const c=byName.get(state.hover||state.selected);if(!c)return;const cap=c.capital[0];setMeasure(true);state.measurePoints=[cap?[cap.lon,cap.lat]:c.anchor];updateMeasureChip();requestDraw();};

document.querySelector('.insp-title').addEventListener('click',()=>{if(innerWidth<=760)$('sheetToggle').click();});
const syncSheet=()=>{const open=!$('inspector').classList.contains('collapsed');$('sheetToggle').setAttribute('aria-expanded',String(open));$('sheetToggle').querySelector('use').setAttribute('href',open?'#i-chev':'#i-chev-up');};
$('sheetToggle').onclick=()=>{const i=$('inspector');i.classList.toggle('collapsed');syncSheet();layoutDirty=true;requestDraw();};
window.addEventListener('earthvision:focus',e=>{const c=byName.get(e.detail.name);if(e.detail.capital&&c){state.hover=null;showCountry(c,{pin:true});const cap=c.capital[e.detail.capitalIndex||0]||c.capital[0];flyTo(cap.lon,cap.lat,Math.max(fz(2.4),state.zoom));}else focusCountry(c);});
let popMode=null;
function closePopover(){$('popover').hidden=true;popMode=null;['layersButton','placesButton','aboutButton','viewPicker'].forEach(id=>$(id).setAttribute('aria-expanded','false'));requestDraw();}
function openPopover(mode,title,content){if(popMode===mode){closePopover();return;}closePopover();popMode=mode;$('popTitle').textContent=title;$('popContent').replaceChildren(...content);$('popover').hidden=false;const btn={layers:'layersButton',places:'placesButton',about:'aboutButton',view:'viewPicker'}[mode];$(btn).setAttribute('aria-expanded','true');
 $('popover').classList.toggle('at-top',mode==='view');requestDraw();}
$('closePopover').onclick=closePopover;
function toggleRow(key,zh,en){const label=el('label','toggle'),t=el('span',null,L(zh,en)),input=el('input');input.type='checkbox';input.checked=state.layers[key];input.setAttribute('role','switch');input.onchange=()=>{state.layers[key]=input.checked;persist();requestDraw();};label.append(t,input);return label;}
$('layersButton').onclick=()=>openPopover('layers',L('图层与标注','Layers & labels'),[
 el('div','pop-sec',L('地图','Map')),toggleRow('solar','晨昏线 · 太阳直射点 · 指针读数','Day/night line, overhead sun, live readout'),toggleRow('borders','国家边界','Country boundaries'),toggleRow('clouds','云层','Clouds (static imagery)'),toggleRow('graticule','经纬网 · 赤道 · 回归线 · 极圈','Graticule & reference lines'),
 el('div','pop-sec',L('标注','Labels')),toggleRow('countries','国家与地区名称','Country & region names'),toggleRow('capitals','首都与行政中心','Capitals & admin centres'),toggleRow('oceans','大洋名称','Ocean names'),toggleRow('geography','海域 · 海峡 · 岛屿 · 地形 · 河湖','Seas, straits, islands, landforms, rivers & lakes'),
 el('p','pop-note',L('名称随缩放逐级补全，密集区域自动避让，选中对象优先显示。','More names appear as you zoom in. Crowded areas thin out on their own, and the selected place always comes first.'))]);
const PLACES=[['中国及周边','China & neighbours',108,28,1.15],['东南亚','Southeast Asia',112,8,2.4],['欧洲','Europe',14,50,2.4],['中东','Middle East',48,27,2.6],['非洲','Africa',20,2,1.5],['北美洲','North America',-100,42,1.5],['南美洲','South America',-60,-18,1.5],['大洋洲','Oceania',140,-25,1.6],['北极','Arctic',0,88,1.1],['南极','Antarctica',0,-88,1.1],['日期变更线','Date line',180,10,1.4],['太平洋','Pacific Ocean',-165,5,1]];
$('placesButton').onclick=()=>{const grid=el('div','places');for(const [zh,en,lon,lat,z] of PLACES){const b=el('button','place-btn');b.type='button';b.append(el('b',null,L(zh,en)));b.onclick=()=>{closePopover();flyTo(lon,lat,fz(z));};grid.append(b);}
 const out=[grid];if(recent.length){out.push(el('div','pop-sec',L('最近','Recent')));const r=el('div','places');for(const n of recent){const c=byName.get(n);const b=el('button','place-btn');b.type='button';b.append(el('b',null,c.flag+' '+nameOf(c)));b.onclick=()=>{closePopover();focusCountry(c);};r.append(b);}out.push(r);}
 openPopover('places',L('图集','Places'),out);};
$('aboutButton').onclick=()=>{const p=t=>{const e=el('p','pop-note');e.innerHTML=t;return e;};openPopover('about',L('来源与说明','Sources & notes'),[
 p(L('太空实景与立体沙盘是同一张地图的两种界面，切换时保留位置、选区、缩放与图层。平面模式使用 Equal Earth 等积投影。','Space and Relief are two looks of the same map; switching keeps your position, selection, zoom and layers. The flat map uses the equal-area Equal Earth projection.')),
 p(L('日照按本机时间计算太阳直射点（已计入均时差），逐像素绘制晨昏线。当地太阳时以太阳位置为准，与时区时间不同；日出日落未计地形影响。云层为静态影像，不是实时天气。','Daylight is computed from your device clock, including the equation of time. Solar time follows the sun, so it differs from civil time; sunrise and sunset ignore terrain. Clouds are a static image, not live weather.')),
 p(L('太空实景的地表、夜景与云层：','Space surface, night lights and clouds: ')+'<a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a>'+L('（基于 NASA 影像，',' (based on NASA imagery, ')+'<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'+L('）。立体沙盘底图、地形起伏与概略边界：','). Relief base map, terrain shading and generalised borders: ')+'<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>'+L('。','.')),
 p(L('台湾省按省级行政单位表示，台北为省级行政中心，与中国联动高亮。边界参照中国公布的地图表示规范，采用 Natural Earth 的中国视角公开数据并作概略处理；本图不是官方标准地图，没有审图号，不用于测绘、导航或官方边界判断。测距按 6,371 km 球体近似。','Taiwan is shown as a province-level administrative unit with Taipei as its provincial administrative centre, highlighted together with China. Borders follow China’s published map conventions, using Natural Earth’s public-domain China point-of-view data in generalised form. This is not an official standard map, carries no map approval number, and is not for surveying, navigation or official boundary decisions. Distances assume a sphere of radius 6,371 km.')),
 p(isEn()?'Shortcuts: <kbd>/</kbd> search　<kbd>←↑↓→</kbd> pan　<kbd>+</kbd><kbd>−</kbd> zoom　<kbd>T</kbd> theme　<kbd>G</kbd> projection　<kbd>L</kbd> layers　<kbd>M</kbd> measure　<kbd>Esc</kbd> close':'快捷键：<kbd>/</kbd> 搜索　<kbd>←↑↓→</kbd> 平移　<kbd>+</kbd><kbd>−</kbd> 缩放　<kbd>T</kbd> 主题　<kbd>G</kbd> 投影　<kbd>L</kbd> 图层　<kbd>M</kbd> 测距　<kbd>Esc</kbd> 关闭')]);};
$('measureButton').onclick=()=>{closePopover();setMeasure(!state.measure);};
/* daylight band: drag to preview the local solar time at the view centre */
const solarRange=$('solarRange');let solarDragging=false;
solarRange.addEventListener('pointerdown',()=>solarDragging=true);window.addEventListener('pointerup',()=>solarDragging=false);
const dayTrack=document.querySelector('.dayband-track');solarRange.style.pointerEvents='none';
function bandAt(e){const r=dayTrack.getBoundingClientRect();solarRange.value=(clamp((e.clientX-r.left)/r.width,0,1)*24).toFixed(2);solarRange.dispatchEvent(new Event('input'));}
dayTrack.style.cursor='ew-resize';
dayTrack.addEventListener('pointerdown',e=>{e.preventDefault();solarDragging=true;try{dayTrack.setPointerCapture(e.pointerId);}catch{}bandAt(e);const mv=ev=>bandAt(ev),up=()=>{solarDragging=false;dayTrack.removeEventListener('pointermove',mv);dayTrack.removeEventListener('pointerup',up);dayTrack.removeEventListener('pointercancel',up);requestDraw();};dayTrack.addEventListener('pointermove',mv);dayTrack.addEventListener('pointerup',up);dayTrack.addEventListener('pointercancel',up);});
solarRange.addEventListener('input',()=>{const real=(state.solar.hour-state.solarOffset+48)%24;let off=+solarRange.value-real;off=((off+12)%24+24)%24-12;state.solarOffset=Math.round(off*4)/4;updateSolar();requestDraw();});
$('solarNow').onclick=()=>{state.solarOffset=0;updateSolar();requestDraw();};
/* view picker: theme × projection as one 2×2 choice */
$('viewPicker').onclick=()=>{const grid=el('div','combos');
 for(const [t,v,zh,en] of [['night-flight','globe','太空实景 · 地球','Space · Globe'],['night-flight','flat','太空实景 · 平面','Space · Flat'],['atlas','globe','立体沙盘 · 地球','Relief · Globe'],['atlas','flat','立体沙盘 · 平面','Relief · Flat']]){
  const b=el('button','combo-tile');b.type='button';b.dataset.themeSet=t;b.dataset.viewSet=v;b.setAttribute('aria-pressed',String(state.theme===t&&state.viewMode===v));
  const pv=el('span','pv');pv.append(el('i'));b.append(pv,el('b',null,L(zh,en)));
  b.onclick=()=>{closePopover();if(t!==state.theme)setTheme(t);if(v!==state.viewMode)setViewMode(v);};grid.append(b);}
 openPopover('view',L('视图','View'),[grid,el('p','pop-note',L('太空实景用真实卫星影像，按太阳方向给山脉打光，深夜可看城市灯光；立体沙盘用地形色和夸张的起伏，像一座实体地形模型。切换时保留位置、选区、缩放与图层。快捷键 T 切主题，G 切投影。','Space uses real satellite imagery, lights the mountains from the sun and shows city lights at night. Relief uses terrain colours with exaggerated heights, like a physical model. Switching keeps your position, selection, zoom and layers. Press T for theme, G for projection.'))]);};
/* spotlight search */
function openSpotlight(){closePopover();$('spotlight').hidden=false;const i=$('countrySearch');i.focus();i.select();if(i.value.trim())i.dispatchEvent(new Event('input'));}
function closeSpotlight(){if($('spotlight').hidden)return;$('spotlight').hidden=true;$('searchTrigger').focus({preventScroll:true});}
$('searchTrigger').onclick=openSpotlight;
$('spotlight').addEventListener('pointerdown',e=>{if(e.target===e.currentTarget)closeSpotlight();});
$('spotlight').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSpotlight();}},true);
window.addEventListener('earthvision:focus',()=>{$('spotlight').hidden=true;});
document.querySelectorAll('#spotHint [data-q]').forEach(b=>b.onclick=()=>{const i=$('countrySearch');i.value=b.dataset.q;i.focus();i.dispatchEvent(new Event('input'));});
/* zoom rail: logarithmic, top = close range */
const track=document.querySelector('.zr-track'),thumb=el('i','zr-thumb');track.append(thumb);
const zoomSlider=$('zoomSlider');
function zoomToFrac(z){const a=Math.log(minZ()),b=Math.log(maxZ());return clamp((Math.log(z)-a)/(b-a),0,1);}
function fracToZoom(f){const a=Math.log(minZ()),b=Math.log(maxZ());return Math.exp(a+(b-a)*clamp(f,0,1));}
function syncZoomRail(){const f=zoomToFrac(state.zoom),h=track.clientHeight-12;thumb.style.top=(6+(1-f)*h-3)+'px';zoomSlider.value=Math.round(f*1000);}
function railAt(e){const r=track.getBoundingClientRect();state.focus=null;state.targetZoom=fracToZoom(1-(e.clientY-r.top-6)/(r.height-12));requestDraw();}
track.addEventListener('pointerdown',e=>{e.preventDefault();try{track.setPointerCapture(e.pointerId);}catch{}railAt(e);const mv=ev=>railAt(ev),up=()=>{track.removeEventListener('pointermove',mv);track.removeEventListener('pointerup',up);};track.addEventListener('pointermove',mv);track.addEventListener('pointerup',up);});
zoomSlider.style.pointerEvents='none';
zoomSlider.addEventListener('input',()=>{state.targetZoom=fracToZoom(+zoomSlider.value/1000);requestDraw();});

/* ── keyboard ── */
canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','_'].includes(e.key)){e.preventDefault();stop();const k=.14/state.zoom;
 if(e.key==='ArrowLeft')state.yaw+=k;if(e.key==='ArrowRight')state.yaw-=k;if(e.key==='ArrowUp')state.pitch=constrainPitch(state.pitch+k);if(e.key==='ArrowDown')state.pitch=constrainPitch(state.pitch-k);
 if(e.key==='+'||e.key==='=')zoomBy(1.25);if(e.key==='-'||e.key==='_')zoomBy(1/1.25);requestDraw();}});
window.addEventListener('keydown',e=>{const typing=/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&document.activeElement.type!=='checkbox'&&document.activeElement.type!=='range';
 if(e.key==='/'&&!typing){e.preventDefault();openSpotlight();return;}
 if(e.key==='Escape'){if(!$('popover').hidden)closePopover();else if(state.measure)setMeasure(false);else if(typing)document.activeElement.blur();return;}
 if(typing||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(k==='t')setTheme(state.theme==='night-flight'?'atlas':'night-flight');
 else if(k==='g')setViewMode(state.viewMode==='flat'?'globe':'flat');
 else if(k==='l')$('layersButton').click();
 else if(k==='m')$('measureButton').click();
 else if(document.activeElement===document.body&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key)){canvas.focus();canvas.dispatchEvent(new KeyboardEvent('keydown',{key:e.key}));e.preventDefault();}
});
window.addEventListener('resize',()=>{layoutDirty=true;requestDraw();});
new ResizeObserver(()=>{layoutDirty=true;requestDraw();}).observe($('inspector'));
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();state.ready=false;toast(L('图形连接中断，正在恢复…','Graphics connection lost. Restoring…'));});
canvas.addEventListener('webglcontextrestored',()=>location.reload());

/* ── language: redraw everything that carries words, keep the map where it is ── */
$('langButton').onclick=()=>I18N.set(isEn()?'zh':'en');
window.addEventListener('earthvision:lang',()=>{closePopover();shown=null;$('worldClock').replaceChildren();$('countrySearch').value='';
 for(const k of Object.keys(textCache))delete textCache[k];
 applyChrome();updateMeasureChip();if(!state.ready)return;
 const hovered=byName.get(state.hover);if(hovered&&hovered.name!==state.selected)renderInspector(hovered,'hover');else renderInspector(byName.get(state.selected)||null,'pinned');
 layoutDirty=true;requestDraw();});

/* ── test hooks (kept compatible with the original) ── */
window.__earth={
 get state(){return {yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,viewMode:state.viewMode,theme:state.theme,selected:state.selected,hover:state.hover,ready:state.ready,solar:{...state.solar},layers:{...state.layers},view:{...view},measurePoints:state.measurePoints.slice()};},
 project,invert,countryAt:(lon,lat)=>countryAt(lon,lat)?.name,eeForward,eeInverse,
 focus:name=>focusCountry(byName.get(name)),
 setView:(lon,lat,zoom=1)=>{stop();state.yaw=rad(-lon);state.zoom=state.targetZoom=zoom;state.pitch=constrainPitch(rad(lat));requestDraw();},
 setViewMode,setTheme,
 hoverAt:(x,y)=>setHover(pickCountry(x,y)),pickAt:(x,y)=>onPick(x,y),
 setSolarTime:time=>{state.solarNow=time;requestDraw();},clearSolarTime:()=>{state.solarNow=null;requestDraw();},
 get metrics(){const sort=a=>a.slice().sort((a,b)=>a-b);return {frames:perf.frames,cpuP95:sort(perf.cpu)[Math.floor(perf.cpu.length*.95)],cpuMedian:sort(perf.cpu)[Math.floor(perf.cpu.length*.5)],frameP95:sort(perf.intervals)[Math.floor(perf.intervals.length*.95)],errors:perf.errors.slice(),countries:countries.length};},
 countries:countries.map(c=>({name:c.name,anchor:c.anchor,capital:c.capital})),
 highlightedNames:()=>highlightMembers(byName.get(state.hover||state.selected)).map(c=>c.name),
 inspector:()=>({state:$('inspState').textContent,name:$('panelName').textContent,en:$('panelEnglish').textContent,flag:$('panelFlag').textContent,capitalLabel:$('capitalLabel').textContent,capital:$('capitalValue').textContent,sovereign:$('sovereignRow').hidden?null:$('sovereignValue').textContent,coords:$('capitalCoordinates').textContent,kind:$('entityKind').textContent})
};
if(innerWidth<=760)$('inspector').classList.add('collapsed');syncSheet();
applyChrome();
init();
})();
