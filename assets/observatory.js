(() => {
'use strict';
const $=id=>document.getElementById(id);
const night=document.documentElement.dataset.theme==='night-flight';
const switchTheme=next=>{try{localStorage.setItem('earthvision-theme',next);}catch{}location.assign('index.html?theme='+next);};
const nextTheme=night?'atlas':'night-flight',switchLabel=night?'切换观测站版':'切换夜航版';
document.title=night?'Night Flight · 夜航地球':'Atlas Observatory · 地图观测站';
['editionLink','themeToggle','themeRailToggle'].forEach(id=>{const el=$(id);if(el){el.onclick=()=>switchTheme(nextTheme);el.setAttribute('aria-label',switchLabel);}});
$('editionLink').textContent=switchLabel;$('themeToggle').textContent=switchLabel;$('themeRailText').textContent=night?'观测':'夜航';
const canvas=$('globe'), labelCanvas=$('labels'), ctx=labelCanvas.getContext('2d');
const rad=x=>x*Math.PI/180, deg=x=>x*180/Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), norm=x=>((x+180)%360+360)%360-180;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const features=window.WORLD_GEOJSON.features, meta=window.COUNTRY_META||{};
const anchorOverrides={China:[104,35],Russia:[96,61],Canada:[-105,58],"United States of America":[-100,39],France:[2,47],Norway:[10,63],Indonesia:[117,-3],Japan:[137,37],Australia:[134,-25],Brazil:[-52,-12],India:[79,22],"New Zealand":[173,-41],Antarctica:[30,-80],"United Kingdom":[-2,54],Malaysia:[104,4],Chile:[-71,-29],Vietnam:[107,16]};
const commonNames={China:"中国","United States of America":"美国","United Kingdom":"英国","South Korea":"韩国","North Korea":"朝鲜",Taiwan:"台湾省"};
const copy={
China:"从青藏高原到东南沿海，山川与河流连接着广阔的东亚大陆。向北寻找蒙古高原，向南探索季风塑造的海岸。",
Japan:"日本列岛位于西北太平洋。从北海道到琉球群岛，岛弧沿亚洲大陆东缘延伸，山地与海岸相互交织。",
India:"喜马拉雅山脉以南，恒河平原连接德干高原，印度半岛伸入阿拉伯海与孟加拉湾之间。",
France:"法国本土位于欧洲西部，连接大西洋与地中海；阿尔卑斯山和比利牛斯山构成鲜明的地形边界。地图也包含其海外领土。",
Brazil:"亚马孙盆地与巴西高原构成南美洲东部的广阔地貌，大西洋海岸向南延伸。",
Australia:"印度洋与太平洋之间的大陆。干旱内陆、东部山地与广阔海岸共同塑造了澳大利亚。",
"United States of America":"北美大陆中部连接大西洋与太平洋；阿拉斯加与夏威夷呈现出截然不同的高纬度和海岛地貌。",
Russia:"横跨欧亚大陆北部，从东欧平原、乌拉尔山脉到西伯利亚，再延伸至太平洋沿岸。",
Yemen:"也门位于阿拉伯半岛西南端，面向红海和亚丁湾。萨那地处高原；亚丁是重要的沿海城市。",
Taiwan:"台湾省位于中国东南沿海，隔台湾海峡与福建相望；台北市作为省级行政中心表示。"
};
const state={yaw:rad(-103),pitch:rad(25),zoom:1,targetZoom:1,viewMode:'globe',selected:'China',hover:null,drag:null,pointers:new Map(),vx:0,vy:0,focus:null,measure:false,measurePoints:[],layers:{borders:true,clouds:true,graticule:true,countries:true,capitals:true,oceans:true,geography:true},ready:false,frame:0,last:0,solar:{amount:1,elevation:0,phase:'白天',hour:12},solarNow:null};
const view={w:0,h:0,cx:0,cy:0,r:0,dpr:1};
let gl,program,uniforms={},textures=[],dirty=true,hoverPending=null,hoverAt=0,lastMask='',statusTimer,solarTimer;
const perf={cpu:[],intervals:[],frames:0,errors:[]};
function polygons(f){return f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;}
function unwrap(ring){let previous=ring[0][0];return ring.map(([lon,lat],i)=>{if(i){while(lon-previous>180)lon-=360;while(lon-previous< -180)lon+=360;}previous=lon;return [lon,lat];});}
function area(r){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return Math.abs(a/2);}
const countries=features.map((f,i)=>{
 const p=f.properties,m=meta[p.name]||{},rings=polygons(f).map(poly=>poly.map(unwrap));
 const main=rings.map(p=>p[0]).sort((a,b)=>area(b)-area(a))[0];
 const anchor=anchorOverrides[p.name]||[norm(main.reduce((s,p)=>s+p[0],0)/main.length),main.reduce((s,p)=>s+p[1],0)/main.length];
 const capital=Array.isArray(m.capitals)?m.capitals:[{zh:m.capitalZh||p.capital,en:m.capitalEn||p.capital,lon:m.capitalLon??p.capital_lon,lat:m.capitalLat??p.capital_lat}];
 return {i,f,p,m,rings,anchor,name:p.name,parent:p.parentName||null,zh:commonNames[p.name]||p.zh||p.name,en:p.displayEn||p.name,flag:m.flag||p.flag||'◌',area:area(main),capital:capital.filter(c=>Number.isFinite(c.lon)&&Number.isFinite(c.lat))};
});
const byName=new Map(countries.map(c=>[c.name,c]));
const countryOrder=countries.slice().sort((a,b)=>b.area-a.area);
const oceans=[[160,12,'太 平 洋','Pacific Ocean'],[-150,4,'太 平 洋','Pacific Ocean'],[-30,12,'大 西 洋','Atlantic Ocean'],[78,-18,'印 度 洋','Indian Ocean'],[50,79,'北 冰 洋','Arctic Ocean'],[100,-58,'南 冰 洋','Southern Ocean']];
function camera(lon,lat){const a=rad(lon),b=rad(lat),x=Math.cos(b)*Math.sin(a),y=Math.sin(b),z=Math.cos(b)*Math.cos(a),sy=Math.sin(state.yaw),cy=Math.cos(state.yaw),sp=Math.sin(state.pitch),cp=Math.cos(state.pitch),x1=cy*x+sy*z,z1=-sy*x+cy*z;return {x:x1,y:cp*y-sp*z1,z:sp*y+cp*z1};}
function flatScale(){return Math.min(view.w/360,view.h/180)*.96*state.zoom;}
function pitchLimit(){return state.viewMode==='flat'?rad(Math.max(0,90-90/state.zoom)):Math.PI/2;}
function constrainPitch(value){return clamp(value,-pitchLimit(),pitchLimit());}
function project(lon,lat){if(state.viewMode==='flat'){const scale=flatScale(),centerLon=norm(-deg(state.yaw)),centerLat=deg(state.pitch),dx=norm(lon-centerLon),dy=lat-centerLat;return {x:view.cx+dx*scale,y:view.cy-dy*scale,z:Math.abs(dx)<=180&&Math.abs(dy)<=90?1:-1};}const c=camera(lon,lat),r=view.r*state.zoom;return {x:view.cx+c.x*r,y:view.cy-c.y*r,z:c.z};}
function invert(x,y){if(state.viewMode==='flat'){const scale=flatScale(),lon=norm(-deg(state.yaw)+(x-view.cx)/scale),lat=deg(state.pitch)-(y-view.cy)/scale;return Math.abs(lat)<=90?[lon,lat]:null;}const r=view.r*state.zoom,px=(x-view.cx)/r,py=(view.cy-y)/r,z2=1-px*px-py*py;if(z2<0)return null;const z=Math.sqrt(z2),sp=Math.sin(state.pitch),cp=Math.cos(state.pitch),sy=Math.sin(state.yaw),cy=Math.cos(state.yaw),wy=cp*py+sp*z,z1=-sp*py+cp*z,wx=cy*px-sy*z1,wz=sy*px+cy*z1;return [norm(deg(Math.atan2(wx,wz))),deg(Math.asin(clamp(wy,-1,1)))];}
function inRing(lon,lat,ring){const average=ring.reduce((a,p)=>a+p[0],0)/ring.length;lon+=Math.round((average-lon)/360)*360;let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>lat)!==(b[1]>lat)&&lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
function countryAt(lon,lat){return countries.find(c=>c.rings.some(p=>inRing(lon,lat,p[0])&&!p.slice(1).some(r=>inRing(lon,lat,r))))||null;}
function resize(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);if(w===view.w&&h===view.h&&dpr===view.dpr)return;
 Object.assign(view,{w,h,dpr});const mobile=w<=760;
 view.cx=mobile?w*.5:w*(state.viewMode==='flat'?(night?.56:.58):(night?.615:.635));view.cy=mobile?h*.43:h*(state.viewMode==='flat'?.5:(night?.53:.505));
 view.r=mobile?Math.min(w*.485,h*.34):Math.min(h*(night?.475:.472),w*(night?.375:.353));
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);labelCanvas.width=canvas.width;labelCanvas.height=canvas.height;
 if(gl)gl.viewport(0,0,canvas.width,canvas.height);dirty=true;
}
const vertex='attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
const fragment=String.raw`
precision highp float;
varying vec2 uv;
uniform vec2 resolution, center;
uniform float radius,yaw,pitch,night,borders,clouds,grid,sunAmount,sunAngle,flatMapMode,flatScale;
uniform vec2 flatCenter;
uniform sampler2D dayMap,nightMap,cloudMap,borderMap,highlightMap;
const float PI=3.141592653589793;
void main(){
 vec2 pixel=vec2(uv.x*resolution.x,(1.-uv.y)*resolution.y);
 vec2 p=vec2(pixel.x-center.x,center.y-pixel.y)/radius;
 float d=length(p);
 float cosmic=max(night*.72,1.-sunAmount);
 vec3 bg=mix(vec3(.957,.949,.922),vec3(.008,.016,.031),cosmic);
 if(flatMapMode>.5){
  vec2 fp=(pixel-center)/flatScale;
  if(abs(fp.x)>180.||abs(fp.y)>90.){gl_FragColor=vec4(bg,1.);return;}
  float longitude=flatCenter.x+fp.x;
  float latitude=flatCenter.y-fp.y;
  vec2 st=vec2(longitude/360.+.5,.5-latitude/180.);
  vec3 surface=texture2D(dayMap,st).rgb;
  float solarNight=1.-sunAmount;
  vec3 color=surface*mix(.16,.98,sunAmount);
  vec3 cities=texture2D(nightMap,st).rgb;
  color+=cities*max(night*.35,solarNight)*2.0;
  float cloud=pow(texture2D(cloudMap,st).r,1.6)*clouds;
  color=mix(color,vec3(.92,.95,.97)*(.38+.62*sunAmount),cloud*.25);
  float border=texture2D(borderMap,st).a*borders;
  color=mix(color,vec3(.88,.91,.83),border*.42);
  vec4 selection=texture2D(highlightMap,st);
  vec3 accent=mix(vec3(.97,.77,.39),vec3(1.,.62,.16),night);
  color=mix(color,accent,selection.r*.13);color=mix(color,accent,selection.g*.91);
  float pxWidth=clamp(1.1/flatScale,.025,.16);
  float parallels=min(abs(latitude),min(abs(abs(latitude)-23.4366),abs(abs(latitude)-66.56)));
  float dash=step(.35,fract(longitude/2.0));
  float reference=(1.-smoothstep(pxWidth,pxWidth*2.1,parallels))*dash;
  float gridLat=abs(mod(latitude+15.,30.)-15.);float gridLon=abs(mod(longitude+15.,30.)-15.)*max(.12,cos(latitude*PI/180.));
  float graticule=1.-smoothstep(pxWidth*.55,pxWidth*1.6,min(gridLat,gridLon));
  color=mix(color,vec3(.58,.72,.77),graticule*.16*grid);color=mix(color,vec3(.82,.87,.85),reference*.48*grid);
  gl_FragColor=vec4(color,1.);return;
 }
 if(d>1.){
  float halo=exp(-(d-1.)*(night>.5?70.:105.))*(night>.5?.78:.15+(.25*(1.-sunAmount)));
  vec3 atmosphere=mix(vec3(.56,.67,.69),vec3(.14,.46,1.),cosmic);
  vec2 sunPos=vec2(1.17*cos(sunAngle),-.38*sin(sunAngle));
  float sunGlow=exp(-length(p-sunPos)*5.0)*(1.-cosmic*.15);
  float sunCore=smoothstep(.055,.0,length(p-sunPos));
  vec2 starCell=floor(pixel*.32);
  vec2 starLocal=fract(pixel*.32)-.5;
  float star=step(.9984,fract(sin(dot(starCell,vec2(12.9898,78.233)))*43758.5453))*smoothstep(.26,.03,length(starLocal));
  vec3 space=mix(bg,atmosphere,halo)+vec3(1.,.42,.08)*sunGlow*.65+vec3(1.,.76,.35)*sunCore+vec3(.55,.75,1.)*star*cosmic*.55;
  gl_FragColor=vec4(space,1.);return;
 }
 vec3 n=vec3(p,sqrt(max(0.,1.-dot(p,p))));
 float sy=sin(yaw),cy=cos(yaw),sp=sin(pitch),cp=cos(pitch);
 float wy=cp*n.y+sp*n.z,z1=-sp*n.y+cp*n.z;
 vec3 w=vec3(cy*n.x-sy*z1,wy,sy*n.x+cy*z1);
 vec2 st=vec2(atan(w.x,w.z)/(2.*PI)+.5,.5-asin(clamp(w.y,-1.,1.))/PI);
 vec3 surface=texture2D(dayMap,st).rgb;
 vec3 sunDir=normalize(vec3(.44*cos(sunAngle),.36*sin(sunAngle),.92));
 float light=max(0.,dot(n,sunDir));
 float solarNight=1.-sunAmount;
 float shade=mix(.40+.68*light,.09+.99*pow(light,1.65),max(night*.58,solarNight));
 vec3 color=surface*shade;
 float blue=max(0.,surface.b-max(surface.r,surface.g));
 color+=vec3(.005,.025,.038)*blue;
 vec3 cities=texture2D(nightMap,st).rgb;
 color+=cities*max(night*.45,solarNight)*pow(1.-light,1.45)*2.4;
 float cloud=pow(texture2D(cloudMap,st).r,1.6)*clouds;
 color=mix(color,vec3(.92,.95,.97)*(.45+.55*light),cloud*mix(.27,.28,max(night*.5,solarNight)));
 float edge=pow(1.-n.z,3.5);
 color=mix(color,vec3(.20,.48,.82),edge*mix(.15,.46,max(night*.5,solarNight)));
 float border=texture2D(borderMap,st).a*borders;
 color=mix(color,vec3(.86,.88,.75),border*.38);
 vec4 selection=texture2D(highlightMap,st);
 vec3 accent=mix(vec3(.97,.77,.39),vec3(1.,.62,.16),night);
 color=mix(color,accent,selection.r*.13);
 color=mix(color,accent,selection.g*.91);
 float latitude=asin(clamp(w.y,-1.,1.))*180./PI;
 float longitude=atan(w.x,w.z)*180./PI;
 float pxWidth=clamp(42./radius,.035,.12);
 float parallels=min(abs(latitude),min(abs(abs(latitude)-23.4366),abs(abs(latitude)-66.56)));
 float dash=step(.35,fract(longitude/2.0));
 float reference=(1.-smoothstep(pxWidth,pxWidth*2.1,parallels))*dash;
 float gridLat=abs(mod(latitude+15.,30.)-15.);
 float gridLon=abs(mod(longitude+15.,30.)-15.)*max(.12,cos(latitude*PI/180.));
 float graticule=1.-smoothstep(pxWidth*.55,pxWidth*1.6,min(gridLat,gridLon));
 color=mix(color,vec3(.58,.72,.77),graticule*.13*grid);
 color=mix(color,vec3(.82,.87,.85),reference*.43*grid);
 float limb=smoothstep(.997,1.,d);
 color=mix(color,mix(vec3(.60,.70,.74),vec3(.35,.67,1.),max(night*.5,solarNight)),limb);
 gl_FragColor=vec4(color,1.);
}
`;
function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
function makeTexture(source,unit){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);textures[unit]=t;return t;}
function mapCanvas(width=4096){const c=document.createElement('canvas');c.width=width;c.height=width/2;return c;}
const bordersCanvas=mapCanvas(),highlightCanvas=mapCanvas(2048);
function countryPath(context,c,begin=true){const w=context.canvas.width,h=context.canvas.height;if(begin)context.beginPath();for(const poly of c.rings){for(const ring of poly){for(const shift of [-360,0,360]){ring.forEach(([lon,lat],i)=>{const x=(lon+shift+180)/360*w,y=(90-lat)/180*h;i?context.lineTo(x,y):context.moveTo(x,y);});context.closePath();}}}}
function highlightMembers(c){return c&&(c.name==='China'||c.parent==='China')?[byName.get('China'),byName.get('Taiwan')].filter(Boolean):c?[c]:[];}
function updateHighlight(){const name=state.hover||state.selected||'';if(name===lastMask)return;lastMask=name;const c=byName.get(name),context=highlightCanvas.getContext('2d');context.clearRect(0,0,2048,1024);if(c){context.beginPath();for(const member of highlightMembers(c))countryPath(context,member,false);context.fillStyle='rgb(255,0,0)';context.fill('evenodd');context.strokeStyle='rgb(255,255,0)';context.lineJoin='round';context.lineWidth=2.5;context.stroke();}
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,textures[4]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,highlightCanvas);
}
async function init(){
 try{
 gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)throw Error('当前浏览器无法启用三维图形，请在 Safari 或 Chrome 中打开。');
 program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 for(const name of ['resolution','center','radius','yaw','pitch','night','borders','clouds','grid','sunAmount','sunAngle','flatMapMode','flatCenter','flatScale','dayMap','nightMap','cloudMap','borderMap','highlightMap'])uniforms[name]=gl.getUniformLocation(program,name);
 const imgs=await Promise.all(['day','night','clouds'].map(key=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('本地地球影像加载失败：'+key));im.src=window.EARTH_TEXTURES[key];})));
 const sample=document.createElement('canvas');sample.width=512;sample.height=256;const sampleCtx=sample.getContext('2d',{willReadFrequently:true});sampleCtx.drawImage(imgs[0],0,0,512,256);
 const pixels=sampleCtx.getImageData(0,0,512,256).data;
 countries.forEach(c=>{const i=(clamp(Math.floor((90-c.anchor[1])/180*256),0,255)*512+clamp(Math.floor((c.anchor[0]+180)/360*512),0,511))*4;c.lightLabel=(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)/255<.48;});
 const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 imgs.forEach((im,i)=>{let source=im;if(im.width>max){source=document.createElement('canvas');source.width=max;source.height=max/2;source.getContext('2d').drawImage(im,0,0,max,max/2);}makeTexture(source,i);});
 const bc=bordersCanvas.getContext('2d');bc.strokeStyle='#fff';bc.lineWidth=1;bc.lineJoin='round';countries.forEach(c=>{countryPath(bc,c);bc.stroke();});makeTexture(bordersCanvas,3);makeTexture(highlightCanvas,4);
 ['dayMap','nightMap','cloudMap','borderMap','highlightMap'].forEach((n,i)=>gl.uniform1i(uniforms[n],i));gl.uniform1f(uniforms.night,night?1:0);
 state.ready=true;resize();showCountry(byName.get('China'));$('loading').hidden=true;requestDraw();
 solarTimer=window.setInterval(()=>{if(state.ready){updateSolar();requestDraw();}},30000);
 window.__EARTH_READY__=true;
 }catch(error){perf.errors.push(error.message);$('loading').innerHTML='<span>地图暂时无法打开</span><small></small>';$('loading').querySelector('small').textContent=error.message;console.error(error);}
}
function solarSmooth(x){return clamp(x,0,1)*clamp(x,0,1)*(3-2*clamp(x,0,1));}
function updateSolar(now=state.solarNow??Date.now()){
 const date=new Date(now),yearStart=Date.UTC(date.getUTCFullYear(),0,0),day=Math.floor((Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())-yearStart)/86400000);
 const lon=norm(-deg(state.yaw)),lat=deg(state.pitch),utc=date.getUTCHours()+date.getUTCMinutes()/60+date.getUTCSeconds()/3600;
 const hour=(utc+lon/15+24)%24,declination=rad(-23.44*Math.cos(2*Math.PI*(day+10)/365)),hourAngle=rad((hour-12)*15),latitude=rad(lat);
 const elevation=deg(Math.asin(Math.sin(latitude)*Math.sin(declination)+Math.cos(latitude)*Math.cos(declination)*Math.cos(hourAngle)));
 const amount=solarSmooth((elevation+9)/17);
 const phase=elevation>6?'白天':elevation>-9?(hour<12?'黎明':'日落'):'夜间';
 state.solar={amount,elevation,phase,hour};
 const localTime=String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor((hour%1)*60)).padStart(2,'0');
 $('solarPhase').textContent=phase+' · '+localTime;$('solarDetails').textContent='自动 · 当地太阳时 '+localTime;
 document.documentElement.style.setProperty('--solar-amount',amount.toFixed(3));
}
function draw(){const start=performance.now();resize();updateSolar();updateHighlight();
 gl.uniform2f(uniforms.resolution,view.w,view.h);gl.uniform2f(uniforms.center,view.cx,view.cy);gl.uniform1f(uniforms.radius,view.r*state.zoom);gl.uniform1f(uniforms.yaw,state.yaw);gl.uniform1f(uniforms.pitch,state.pitch);
 gl.uniform1f(uniforms.borders,state.layers.borders?1:0);gl.uniform1f(uniforms.clouds,state.layers.clouds?1:0);gl.uniform1f(uniforms.grid,state.layers.graticule?1:0);gl.uniform1f(uniforms.sunAmount,state.solar.amount);gl.uniform1f(uniforms.sunAngle,rad((state.solar.hour-12)*15));gl.uniform1f(uniforms.flatMapMode,state.viewMode==='flat'?1:0);gl.uniform2f(uniforms.flatCenter,norm(-deg(state.yaw)),deg(state.pitch));gl.uniform1f(uniforms.flatScale,flatScale());gl.drawArrays(gl.TRIANGLES,0,6);
 drawLabels();updateReadout();perf.cpu.push(performance.now()-start);if(perf.cpu.length>240)perf.cpu.shift();perf.frames++;dirty=false;
}
function requestDraw(){dirty=true;if(!state.frame)state.frame=requestAnimationFrame(tick);}
function tick(time){state.frame=0;const dt=Math.min(32,time-(state.last||time-16.7));state.last=time;let motion=false;
 if(state.focus){const f=state.focus,t=clamp((time-f.start)/f.duration,0,1),e=1-Math.pow(1-t,3);state.yaw=f.yaw+(f.toYaw-f.yaw)*e;state.pitch=constrainPitch(f.pitch+(f.toPitch-f.pitch)*e);state.zoom=f.zoom+(f.toZoom-f.zoom)*e;state.targetZoom=state.zoom;motion=true;if(t>=1)state.focus=null;}
 else if(!state.drag&&state.pointers.size===0){if(Math.abs(state.vx)+Math.abs(state.vy)>.000015){state.yaw+=state.vx*dt;state.pitch=constrainPitch(state.pitch+state.vy*dt);const damp=Math.exp(-dt/140);state.vx*=damp;state.vy*=damp;motion=true;}else state.vx=state.vy=0;}
 const dz=state.targetZoom-state.zoom;if(Math.abs(dz)>.0002){state.zoom+=dz*(reduce?1:1-Math.exp(-dt/45));state.pitch=constrainPitch(state.pitch);motion=true;}
 if(hoverPending&&time-hoverAt>70&&!motion&&!state.drag){hoverAt=time;const pos=hoverPending;hoverPending=null;setHover(pickCountry(pos.x,pos.y),pos);}
 if(state.ready&&(dirty||motion))draw();
 if(motion){perf.intervals.push(dt);if(perf.intervals.length>240)perf.intervals.shift();}
 if(motion||hoverPending)state.frame=requestAnimationFrame(tick);
}
function formatCoord(lon,lat){return Math.abs(lat).toFixed(1)+'° '+(lat>=0?'N':'S')+'   '+Math.abs(lon).toFixed(1)+'° '+(lon>=0?'E':'W');}
function updateReadout(){document.documentElement.classList.toggle('close-view',state.zoom>1.2);$('coordinates').textContent=formatCoord(norm(-deg(state.yaw)),deg(state.pitch));$('viewScale').textContent=(state.viewMode==='flat'?'平面地图 / Flat map':'全球视野 / Globe')+(state.zoom>=1.2?' '+state.zoom.toFixed(1)+'×':'');const km=state.viewMode==='flat'?100/flatScale()*111:100/(view.r*state.zoom)*6371;const steps=[100,200,500,1000,2000,5000],s=steps.reduce((a,b)=>Math.abs(b-km)<Math.abs(a-km)?b:a);$('scaleText').textContent=s.toLocaleString()+' km';$('scaleBar').style.width=(state.viewMode==='flat'?s/111*flatScale():s/6371*view.r*state.zoom)+'px';}
function drawLabels(){
 ctx.setTransform(view.dpr,0,0,view.dpr,0,0);ctx.clearRect(0,0,view.w,view.h);
 const boxes=[],inset=view.w>760?(night?210:190):12;
 const panel=$('countryPanel'),blocked=[];
 if(!panel.hidden){const r=panel.getBoundingClientRect();blocked.push({left:r.left-6,right:r.right+6,top:r.top-6,bottom:r.bottom+6});}
 if(view.w>760&&!night&&state.zoom<=1.2)blocked.push({left:180,right:400,top:0,bottom:320});
 if(!$('settingsSheet').hidden){const r=$('settingsSheet').getBoundingClientRect();blocked.push({left:r.left,right:r.right,top:r.top,bottom:r.bottom});}
 const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 function text(zh,en,lon,lat,{size=12,color='#f1f0da',spacing=0,weight='600',priority=false,dy=0,country=null}={}){
  const p=project(lon,lat);if(p.z<.19||p.x<inset||p.x>view.w-18||p.y<(night?80:25)||p.y>view.h-(view.w<=760?85:40))return;
  const font=weight+' '+size+'px Georgia, "Songti SC", serif';
  ctx.font=font;const a=ctx.measureText(zh).width;ctx.font=(size*.72)+'px Georgia, serif';const b=en?ctx.measureText(en).width:0;
  const box={left:p.x-Math.max(a,b)/2-5,right:p.x+Math.max(a,b)/2+5,top:p.y-size-4+dy,bottom:p.y+(en?size*.9:3)+dy};
  if(box.left<inset||box.right>view.w-12||box.top<(night?70:12)||box.bottom>view.h-(view.w<=760?80:35))return;
  const r=view.r*state.zoom-3;if(state.viewMode!=='flat'&&[[box.left,box.top],[box.right,box.top],[box.left,box.bottom],[box.right,box.bottom]].some(([x,y])=>Math.hypot(x-view.cx,y-view.cy)>r))return;
  if(blocked.some(b=>intersects(box,b))||boxes.some(b=>intersects(box,b)))return;box.country=country;boxes.push(box);
  ctx.textAlign='center';ctx.shadowColor=color==='#263029'?'rgba(255,255,227,.8)':'rgba(2,15,22,.95)';ctx.shadowBlur=1.5;ctx.shadowOffsetY=.5;
  ctx.font=font;ctx.fillStyle=color;ctx.fillText(zh,p.x,p.y+dy);
  if(en){ctx.font=(size*.72)+'px Georgia, serif';ctx.fillStyle=color;ctx.globalAlpha=.85;ctx.fillText(en,p.x,p.y+size*.92+dy);ctx.globalAlpha=1;}ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 }
 const selected=byName.get(state.selected),hover=byName.get(state.hover);
 if(state.layers.countries){
  const order=[hover,selected,...countryOrder].filter((c,i,a)=>c&&a.indexOf(c)===i);
  for(const c of order){const active=c===selected||c===hover;
   if(!active&&state.zoom<1.5&&c.area<26)continue;
   if(!active&&state.zoom<2.1&&c.area<4)continue;
   text(c.zh,c.en,...c.anchor,{size:active?21:c.area>450?16:14,color:!night&&!c.lightLabel?'#263029':active?'#fff6ce':'#f1f0de',weight:'600',country:c.name});
  }
 }
 if(state.layers.capitals)for(const c of countryOrder){
  const active=c===selected||c===hover;
  if(!active&&state.zoom<1.35)continue;
  for(const cap of c.capital){const p=project(cap.lon,cap.lat);if(p.z<.14||p.x<inset||p.y<70||p.y>view.h-70)continue;
   if(blocked.some(b=>p.x>b.left&&p.x<b.right&&p.y>b.top&&p.y<b.bottom))continue;
   ctx.fillStyle=night?'#f8b14c':'#ffe1a3';ctx.beginPath();ctx.arc(p.x,p.y,active?3:1.5,0,Math.PI*2);ctx.fill();
   if(active||state.zoom>1.6)text(cap.zh,cap.en,cap.lon,cap.lat,{size:active?12:10,color:'#f5d79f',dy:-10});
  }
 }
 if(state.layers.oceans)oceans.forEach(([lon,lat,zh,en])=>text(zh,en,lon,lat,{size:17,color:'#b7d3e1'}));
 if(state.layers.graticule){const lon=norm(-deg(state.yaw)-39);[[0,'赤 道','Equator'],[23.4366,'北回归线','Tropic of Cancer'],[-23.4366,'南回归线','Tropic of Capricorn'],[66.56,'北极圈','Arctic Circle'],[-66.56,'南极圈','Antarctic Circle']].forEach(([lat,zh,en])=>text(zh,en,lon,lat,{size:10,color:'#c7d1ca',dy:-5}));}
 if(state.layers.geography&&state.zoom>1.55)for(const [kind,items] of Object.entries(window.GEOGRAPHY_LABELS||{})){if(kind==='continents')continue;for(const [name,lon,lat] of items)text(name,'',lon,lat,{size:10,color:kind==='landforms'?'#ebd2a1':'#b9d3d9'});}
 if(Math.abs(deg(state.pitch))>58)text(state.pitch>0?'北极点':'南极点',state.pitch>0?'North Pole':'South Pole',norm(-deg(state.yaw)),state.pitch>0?90:-90,{size:13});
 if(state.measurePoints.length){ctx.strokeStyle='#f5be64';ctx.lineWidth=2;for(const point of state.measurePoints){const p=project(...point);if(p.z>0){ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.stroke();}}
 if(state.measurePoints.length===2){const [a,b]=state.measurePoints,va=geoVec(...a),vb=geoVec(...b),omega=Math.acos(clamp(va.reduce((s,v,i)=>s+v*vb[i],0),-1,1));ctx.beginPath();let open=false;for(let i=0;i<=80;i++){const t=i/80,sin=Math.sin(omega),v=sin<1e-6?va:va.map((x,j)=>(x*Math.sin((1-t)*omega)+vb[j]*Math.sin(t*omega))/sin),p=project(deg(Math.atan2(v[0],v[2])),deg(Math.asin(clamp(v[1],-1,1))));if(p.z<=0){open=false;continue;}open?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);open=true;}ctx.stroke();}}
 window.__MAP_LABEL_AUDIT__={placed:boxes.length,boxes,zoom:state.zoom};
}
function geoVec(lon,lat){return [Math.cos(rad(lat))*Math.sin(rad(lon)),Math.sin(rad(lat)),Math.cos(rad(lat))*Math.cos(rad(lon))];}
function locationFor(c){const known={China:['东亚','East Asia'],Japan:['东亚','East Asia'],India:['南亚','South Asia'],Yemen:['阿拉伯半岛','Arabian Peninsula'],France:['西欧及海外地区','Western Europe & overseas'],Brazil:['南美洲','South America'],Australia:['大洋洲','Oceania'],Russia:['欧亚大陆','Eurasia']};if(known[c.name])return known[c.name];const [lon,lat]=c.anchor;if(lat< -60)return ['南极洲','Antarctica'];return [(lat>=0?'北半球':'南半球')+' · '+(lon>=0?'东半球':'西半球'),(lat>=0?'Northern':'Southern')+' / '+(lon>=0?'Eastern':'Western')+' hemispheres'];}
function showCountry(c){if(!c)return;state.selected=c.name;const panel=$('countryPanel');panel.hidden=false;$('panelFlag').textContent=c.flag;$('panelName').textContent=c.zh;$('panelEnglish').textContent=c.en;$('entityKind').textContent=(c.m.entityTypeZh||c.p.entityTypeZh||'国家或地区')+' / Geographic profile';
 const capitalLabelZh=c.m.capitalLabelZh||c.p.capitalLabelZh||'首都',capitalLabelEn=c.m.capitalLabelEn||c.p.capitalLabelEn||'Capital',capitalLabel=$('capitalLabel');capitalLabel.replaceChildren(document.createTextNode(capitalLabelZh+' '));const labelEn=document.createElement('small');labelEn.textContent=capitalLabelEn;capitalLabel.append(labelEn);
 $('capitalValue').replaceChildren();for(const cap of c.capital){const line=document.createElement('div');line.textContent=cap.zh+(cap.roleZh?' · '+cap.roleZh:'');const en=document.createElement('small');en.textContent=cap.en;line.append(en);$('capitalValue').append(line);}if(!c.capital.length)$('capitalValue').textContent='不适用 / Not applicable';
 const loc=locationFor(c);$('locationValue').textContent=loc[0];const en=document.createElement('small');en.textContent=loc[1];$('locationValue').append(en);
 $('capitalCoordinates').textContent=c.capital.length?formatCoord(c.capital[0].lon,c.capital[0].lat):'不适用';
 $('panelCopy').textContent=copy[c.name]||'在地球上观察'+c.zh+'的海陆位置与周边地形。放大可查看首都与地理标注，点击邻近地区可继续探索。';
 $('panelNote').textContent=c.m.statusNoteZh||'';$('mapA11yStatus').textContent='已选择'+c.zh;requestDraw();
}
function setHover(c){state.hover=c?c.name:null;$('hoverCard').hidden=true;if(c&&!state.drag&&state.selected!==c.name)showCountry(c);dirty=true;}
function stop(){state.focus=null;state.vx=state.vy=0;state.last=performance.now();}
function focusCountry(c,zoom=1.35){if(!c)return;stop();showCountry(c);const to=-rad(c.anchor[0]);let delta=Math.atan2(Math.sin(to-state.yaw),Math.cos(to-state.yaw));state.focus={start:performance.now(),duration:reduce?1:650,yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,toYaw:state.yaw+delta,toPitch:constrainPitch(rad(clamp(c.anchor[1],-82,82))),toZoom:zoom};requestDraw();}
function toast(message){clearTimeout(statusTimer);$('status').textContent=message;$('status').hidden=false;statusTimer=setTimeout(()=>$('status').hidden=true,2600);}
function pickCountry(x,y){const label=(window.__MAP_LABEL_AUDIT__?.boxes||[]).find(b=>b.country&&x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom);if(label)return byName.get(label.country);
 if(state.layers.capitals){const eligible=countries.filter(c=>state.zoom>=1.35||c.name===state.selected||c.name===state.hover);let closest=null,distance=7;for(const c of eligible)for(const cap of c.capital){const p=project(cap.lon,cap.lat),d=Math.hypot(p.x-x,p.y-y);if(p.z>.14&&d<distance){closest=c;distance=d;}}if(closest)return closest;}
 const geo=invert(x,y);return geo?countryAt(...geo):null;}
function onPick(x,y){const point=invert(x,y);if(!point)return;if(state.measure){if(state.measurePoints.length===2)state.measurePoints=[];state.measurePoints.push(point);if(state.measurePoints.length===2){const [a,b]=state.measurePoints,va=geoVec(...a),vb=geoVec(...b),distance=6371*Math.acos(clamp(va.reduce((s,v,i)=>s+v*vb[i],0),-1,1));$('measureStatus').textContent='两点大圆距离 '+Math.round(distance).toLocaleString()+' km · 再点可重新测量';}else $('measureStatus').textContent='起点已标记，请点击第二个地点';requestDraw();return;}const c=pickCountry(x,y);if(c)showCountry(c);}
canvas.addEventListener('pointerdown',e=>{stop();hoverPending=null;canvas.setPointerCapture(e.pointerId);state.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});state.hover=null;$('hoverCard').hidden=true;const ps=[...state.pointers.values()];if(ps.length===2){state.drag={pinch:true,distance:Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y),zoom:state.zoom,moved:true};}else state.drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,time:e.timeStamp,moved:false};canvas.classList.add('dragging');requestDraw();});
canvas.addEventListener('pointermove',e=>{
 if(!state.pointers.has(e.pointerId)){hoverPending={x:e.clientX,y:e.clientY};requestDraw();return;}
 state.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const d=state.drag;if(!d)return;
 if(state.pointers.size>=2){const ps=[...state.pointers.values()],distance=Math.hypot(ps[1].x-ps[0].x,ps[1].y-ps[0].y);if(d.pinch)state.zoom=state.targetZoom=clamp(d.zoom*distance/Math.max(1,d.distance),.72,5);requestDraw();return;}
 if(d.pinch)return;const dx=e.clientX-d.x,dy=e.clientY-d.y,dt=Math.max(8,e.timeStamp-d.time),r=state.viewMode==='flat'?flatScale():view.r*state.zoom;
 state.yaw+=dx/r;state.pitch=constrainPitch(state.pitch+dy/r);state.vx=clamp(dx/r/dt,-.0015,.0015);state.vy=clamp(dy/r/dt,-.0012,.0012);
 if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>5)d.moved=true;d.x=e.clientX;d.y=e.clientY;d.time=e.timeStamp;requestDraw();
});
function endPointer(e){const d=state.drag;state.pointers.delete(e.pointerId);if(state.pointers.size){const p=[...state.pointers.values()][0];state.drag={x:p.x,y:p.y,sx:p.x,sy:p.y,time:e.timeStamp,moved:true};state.vx=state.vy=0;return;}if(d&&!d.moved&&e.type==='pointerup')onPick(e.clientX,e.clientY);if(reduce||!d||e.type!=='pointerup'||e.timeStamp-d.time>80||d.pinch)state.vx=state.vy=0;state.drag=null;canvas.classList.remove('dragging');requestDraw();}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('pointerleave',()=>{if(!state.drag){state.hover=null;hoverPending=null;$('hoverCard').hidden=true;requestDraw();}});
canvas.addEventListener('wheel',e=>{e.preventDefault();stop();state.hover=null;$('hoverCard').hidden=true;const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.h:1);state.targetZoom=clamp(state.targetZoom*Math.exp(-clamp(delta,-160,160)*(e.ctrlKey?.007:.0022)),.72,5);requestDraw();},{passive:false});
canvas.addEventListener('dblclick',e=>{const p=invert(e.clientX,e.clientY),c=p&&countryAt(...p);if(c)focusCountry(c,Math.min(5,state.zoom*1.55));});
canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key)){e.preventDefault();stop();if(e.key==='ArrowLeft')state.yaw-=.12;if(e.key==='ArrowRight')state.yaw+=.12;if(e.key==='ArrowUp')state.pitch=constrainPitch(state.pitch-.12);if(e.key==='ArrowDown')state.pitch=constrainPitch(state.pitch+.12);if(e.key==='+'||e.key==='=')state.targetZoom=clamp(state.targetZoom*1.2,.72,5);if(e.key==='-')state.targetZoom=clamp(state.targetZoom/1.2,.72,5);requestDraw();}});
$('zoomIn').onclick=()=>{stop();state.targetZoom=clamp(state.targetZoom*1.25,.72,5);requestDraw();};
$('zoomOut').onclick=()=>{stop();state.targetZoom=clamp(state.targetZoom/1.25,.72,5);requestDraw();};
function setViewMode(mode){if(mode===state.viewMode)return;stop();state.viewMode=mode;if(mode==='flat'){state.zoom=state.targetZoom=Math.max(1.3,state.zoom);state.pitch=constrainPitch(state.pitch);}view.w=0;$('viewModeButton').setAttribute('aria-pressed',String(mode==='flat'));$('viewModeLabel').innerHTML=mode==='flat'?'地球<small>3D globe</small>':'平面<small>Flat map</small>';toast(mode==='flat'?'已切换为平面地图':'已切换为三维地球');requestDraw();}
$('viewModeButton').onclick=()=>setViewMode(state.viewMode==='globe'?'flat':'globe');
$('resetView').onclick=()=>{stop();state.targetZoom=1;state.hover=null;state.focus={start:performance.now(),duration:reduce?1:650,yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,toYaw:state.yaw+Math.atan2(Math.sin(rad(-103)-state.yaw),Math.cos(rad(-103)-state.yaw)),toPitch:rad(25),toZoom:1};requestDraw();};
$('northButton').onclick=()=>{stop();state.pitch=rad(25);requestDraw();};
$('closePanel').onclick=()=>{$('countryPanel').hidden=true;state.selected=null;requestDraw();};
$('focusCountry').onclick=()=>focusCountry(byName.get(state.selected),Math.min(5,state.zoom*1.5));
window.addEventListener('earthvision:focus',e=>focusCountry(byName.get(e.detail.name)));
function closeSheet(){$('settingsSheet').hidden=true;document.querySelectorAll('[aria-expanded]').forEach(el=>{if(el.id!=='countrySearch')el.setAttribute('aria-expanded','false');});requestDraw();}
$('closeSheet').onclick=closeSheet;
function openSheet(title,content){$('sheetTitle').textContent=title;$('sheetContent').replaceChildren();if(typeof content==='string')$('sheetContent').innerHTML=content;else $('sheetContent').append(content);$('settingsSheet').hidden=false;requestDraw();}
function settings(mode){const items=mode==='layers'?[['borders','国家边界','Country boundaries'],['clouds','云层','Cloud cover'],['graticule','经纬网与回归线','Geographic reference lines']]:[['countries','国家名称','Country names'],['capitals','首都与标记','Capital cities'],['oceans','海洋名称','Ocean names'],['geography','山川与地理名称','Geography at close range']];
 const list=document.createElement('div');items.forEach(([key,zh,en])=>{const label=document.createElement('label'),text=document.createElement('span'),small=document.createElement('small'),input=document.createElement('input');text.textContent=zh;small.textContent=en;text.append(small);input.type='checkbox';input.checked=state.layers[key];input.setAttribute('aria-label',zh);input.onchange=()=>{state.layers[key]=input.checked;requestDraw();};label.append(text,input);list.append(label);});const note=document.createElement('p');note.textContent=mode==='labels'?'随缩放逐步显示更多名称，密集地区自动避让。可搜索任一国家或首都直接定位。':'影像保存在本机，可离线浏览。云层和夜间光照为示意，不代表实时天气与日照。';list.append(note);openSheet(mode==='layers'?'图层 / Layers':'标注 / Labels',list);$(mode+'Button').setAttribute('aria-expanded','true');}
$('layersButton').onclick=()=>settings('layers');$('labelsButton').onclick=()=>settings('labels');
$('placesButton').onclick=()=>{const list=document.createElement('div');[['China','中国','China'],['Japan','日本','Japan'],['France','法国','France'],['Brazil','巴西','Brazil'],['Australia','澳大利亚','Australia'],[null,'北极地区','Arctic'],[null,'南极洲','Antarctica']].forEach(([name,zh,en],i)=>{const b=document.createElement('button');b.className='place-button';b.textContent=zh;const s=document.createElement('small');s.textContent=en;b.append(s);b.onclick=()=>{closeSheet();if(name)focusCountry(byName.get(name),1.2);else{stop();state.pitch=rad(i===5?85:-85);state.targetZoom=1;requestDraw();}};list.append(b);});openSheet('世界图集 / Places',list);$('placesButton').setAttribute('aria-expanded','true');};
$('measureButton').onclick=()=>{closeSheet();state.measure=!state.measure;state.measurePoints=[];$('measureButton').setAttribute('aria-pressed',String(state.measure));$('measureStatus').hidden=!state.measure;$('measureStatus').textContent='依次点击两个地点，测量地表大圆距离';requestDraw();};
$('exploreButton').onclick=()=>{closeSheet();if(state.measure)$('measureButton').click();$('resetView').click();};
function about(){openSheet('关于这张地球', `<p>Atlas Observatory / Night Flight<br>同一个地球，两种可切换的观察界面。</p><p>拖动旋转地球，双指或滚轮缩放；点击国家查看资料。方向键旋转，加减键缩放。按 / 搜索。</p><p>画面会依当前视野中心的经纬度与本机时间推算当地太阳时，在白天、黎明、日落与夜间自然更新；用于日常浏览，并非实时气象或天文预报。</p><p>地表、夜景与云层：<a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a>，基于 NASA 影像，使用 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> 许可。国界：Natural Earth。图标：Tabler Icons（MIT）。</p><p>边界依照所用数据集绘制；影像与首都资料不是实时数据。测距使用半径 6,371 km 的球体近似。</p><a href="index.html?theme=${nextTheme}">${switchLabel} ↗</a>`);}
$('aboutButton').onclick=about;$('sourcesButton').onclick=about;
window.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();$('countrySearch').focus();}if(e.key==='Escape'){closeSheet();$('hoverCard').hidden=true;if(state.measure)$('measureButton').click();}});
window.addEventListener('resize',requestDraw);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();state.ready=false;toast('图形连接中断，正在恢复…');});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
window.__earth={
 get state(){return {yaw:state.yaw,pitch:state.pitch,zoom:state.zoom,viewMode:state.viewMode,selected:state.selected,hover:state.hover,ready:state.ready,solar:{...state.solar},layers:{...state.layers},view:{...view}};},
 project,invert,countryAt:(lon,lat)=>countryAt(lon,lat)?.name,
 focus:name=>focusCountry(byName.get(name),1.2),
 setView:(lon,lat,zoom=1)=>{stop();state.yaw=rad(-lon);state.pitch=rad(lat);state.zoom=state.targetZoom=zoom;requestDraw();},
 setViewMode,
 setSolarTime:time=>{state.solarNow=time;updateSolar(time);requestDraw();},
 clearSolarTime:()=>{state.solarNow=null;updateSolar();requestDraw();},
 get metrics(){const sort=a=>a.slice().sort((a,b)=>a-b);return {frames:perf.frames,cpuP95:sort(perf.cpu)[Math.floor(perf.cpu.length*.95)],frameP95:sort(perf.intervals)[Math.floor(perf.intervals.length*.95)],errors:perf.errors,countries:countries.length};},
 countries:countries.map(c=>({name:c.name,anchor:c.anchor,capital:c.capital})),
 highlightedNames:()=>highlightMembers(byName.get(state.hover||state.selected)).map(c=>c.name)
};
init();
})();
