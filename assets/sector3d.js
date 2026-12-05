// Project RELIQUARY: EXPERIMENTAL 3D drone view of a star system (sector).
// Loaded by starmap.html only when the 3D button at the top left of a sector is pressed. Everything is drawn with
// WebGL 2 from the same live data as the 2D sector: the star, planets and moons (with the same surface maps, lighting
// and spin), rings, stations and their docks, gates, asteroid fields and belts, buoys and every ship and group, all
// moving in step with the 2D view and with every other visitor. No libraries are used.
// TO REMOVE THE FEATURE: delete this file and the lines marked "3D view" in starmap.html.
(function(){
'use strict';
if(window.SV3D)return;
const TAU=Math.PI*2,NEAR=.5,FAR=4e6,FOV=60*Math.PI/180,FC=2/Math.log2(FAR+1);
let gl=null,root=null,cv=null,hud={},P={},G={},sid=null,ptRange=64,grid=true,hudT=0,lookT=0,follow=null,fdist=60,drag=null,inited=false;
const cam={x:0,y:0,z:0,yaw:0,pitch:0,speed:900},keys=new Set();
const ptex=new Map(),pjob={id:null,gen:null},cards=new Map(),shipTex=new Map();
const W3=(x2,y2,h=0)=>[x2,h,y2]; // 2D sector (x, y) to 3D (x, up, z)
const rgb=s=>String(s).replace(/[^\d,.]/g,'').split(',').slice(0,3).map(v=>(+v||0)/255);
const hexOrRgb=s=>{s=String(s);if(s[0]==='#'){const n=parseInt(s.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];}return rgb(s);};

// ---------- shaders ----------
const HEAD='#version 300 es\nprecision highp float;\nprecision highp int;\n';
const NZ=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}\n`;
const DEPTH='gl_FragDepth=log2(vFD)*uFC*.5;';
const SH={
 sky:[HEAD+`layout(location=0) in vec2 aC;out vec2 vC;void main(){vC=aC;gl_Position=vec4(aC,0.,1.);}`,
  HEAD+NZ+`in vec2 vC;out vec4 o;uniform vec3 uR,uU,uF,uC1,uC2;uniform vec2 uT;uniform float uDen,uSeed;
  void main(){vec3 d=normalize(uF+uR*vC.x*uT.x+uU*vC.y*uT.y);float a=fbm(d*2.1+uSeed),b=fbm(d*4.3-uSeed*.7),band=exp(-d.y*d.y*7.);
  float neb=smoothstep(.42,.92,a*.8+band*.22)*uDen;vec3 c=mix(uC1,uC2,smoothstep(.3,.7,b))*neb*.45+vec3(.004,.008,.016);o=vec4(c,1.);}`],
 pts:[HEAD+`layout(location=0) in vec3 aP;layout(location=1) in float aS;layout(location=2) in vec4 aCol;
  uniform mat4 uPV;uniform mat3 uV;uniform vec3 uCam,uStar;uniform float uK,uMin,uMax;uniform int uMode;out vec4 vCol;out vec3 vL;out float vFD;
  void main(){vec3 p=uMode==2?aP:aP-uCam;gl_Position=uPV*vec4(p,1.);float w=max(gl_Position.w,.001);
  gl_PointSize=uMode==2?aS:clamp(aS*uK/w,uMin,uMax);vCol=aCol;vL=uV*normalize(uStar-aP);vFD=1.+gl_Position.w;}`,
  HEAD+`in vec4 vCol;in vec3 vL;in float vFD;out vec4 o;uniform int uMode;uniform float uFC;
  void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float d=dot(q,q);if(d>1.)discard;
  if(uMode==0){vec3 n=vec3(q,sqrt(1.-d));float l=max(dot(n,normalize(vL)),0.);o=vec4(vCol.rgb*(.1+.95*l),1.);}
  else{float a=pow(1.-sqrt(d),2.)*vCol.a;o=vec4(vCol.rgb*a,a);}`+DEPTH+`}`],
 sphere:HEAD+`layout(location=0) in vec3 aP;uniform mat4 uPV;uniform vec3 uOff;uniform float uR;uniform mat3 uRot;out vec3 vN,vO,vW;out float vFD;
  void main(){vO=aP;vN=uRot*aP;vW=uOff+vN*uR;gl_Position=uPV*vec4(vW,1.);vFD=1.+gl_Position.w;}`,
 planet:HEAD+`in vec3 vN,vO,vW;in float vFD;out vec4 o;uniform sampler2D uT0,uT1,uT2;uniform float uHas,uGiant,uPh,uAtmK,uFC;uniform vec3 uBase,uStar,uAtm,uCloud;
  void main(){vec3 n=normalize(vN),V=normalize(-vW),L=normalize(uStar-vW),ob=normalize(vO);
  vec2 uv=vec2(fract(atan(ob.z,ob.x)/6.2831853-uPh),.5-asin(clamp(ob.y,-1.,1.))/3.14159265);
  vec4 A=uHas>0.?texture(uT0,uv):vec4(uBase,0.);vec4 B=uHas>0.?texture(uT1,uv):vec4(0.);vec3 E=uHas>0.?texture(uT2,uv).rgb:vec3(0.);
  float nl=dot(n,L),dif=clamp((nl+.07)/1.07,0.,1.),amb=.03,cl=A.a;vec3 c=A.rgb*(amb+dif);if(uGiant>0.)c*=.65+.35*max(dot(n,V),0.);
  if(B.r>0.){float hd=max(dot(n,normalize(L+V)),0.);c+=vec3(1.,1.,.95)*pow(hd,70.)*B.r*(1.-cl)*1.2;}
  c+=(uCloud*(amb+dif*1.02)-c)*cl;c+=(uAtm-c)*pow(1.-max(dot(n,V),0.),2.6)*uAtmK*dif*.75;
  float night=smoothstep(.14,-.1,nl);c+=vec3(1.,.77,.47)*B.g*night*(1.-cl*.6);c+=E*B.b*2.*(.55+.45*night);
  o=vec4(min(c,vec3(1.)),1.);`+DEPTH+`}`,
 star:HEAD+NZ+`in vec3 vN,vO,vW;in float vFD;out vec4 o;uniform vec3 uGlow,uCore;uniform float uT,uFC;
  void main(){vec3 n=normalize(vN),V=normalize(-vW),ob=normalize(vO);float mu=max(dot(n,V),0.);
  float g=fbm(ob*9.+vec3(uT*.03))*.6+fbm(ob*34.-vec3(uT*.05))*.4;vec3 c=mix(uGlow*.85,uCore,pow(mu,.45));c=mix(c,vec3(1.),pow(mu,3.)*.55);c*=.8+.32*g;
  o=vec4(c,1.);`+DEPTH+`}`,
 ring:HEAD+`in vec3 vN,vO,vW;in float vFD;out vec4 o;uniform vec3 uP0,uP2,uStar,uOff;uniform float uR,uSeed,uFC;
  void main(){float r=length(vO.xz),t=(r-1.25)/.8;float band=clamp(.5+.35*sin(r*61.+uSeed)+.25*sin(r*23.+uSeed*1.7)+.15*sin(r*140.),0.,1.);
  float a=smoothstep(0.,.08,t)*smoothstep(1.,.86,t)*(.2+.6*band);vec3 d=normalize(uStar-vW),oc=vW-uOff;float b=dot(oc,d),cc=dot(oc,oc)-uR*uR;float sh=(b*b-cc>0.&&b<0.)?.2:1.;
  o=vec4(mix(uP0,uP2,band)*(.3+.7*sh),a);`+DEPTH+`}`,
 glow:[HEAD+`layout(location=0) in vec2 aC;uniform mat4 uPV;uniform vec3 uC,uRt,uUp;uniform float uS;out vec2 vC;out float vFD;
  void main(){vC=aC;gl_Position=uPV*vec4(uC+(uRt*aC.x+uUp*aC.y)*uS,1.);vFD=1.+gl_Position.w;}`,
  HEAD+`in vec2 vC;in float vFD;out vec4 o;uniform vec3 uGlow;uniform float uIn,uA,uFC;
  void main(){float d=length(vC),e=clamp((d-uIn)/(1.-uIn),0.,1.);if(d>1.)discard;float a=pow(1.-e,2.6)*uA;o=vec4(uGlow*a,a);`+DEPTH+`}`],
 card:[HEAD+`layout(location=0) in vec2 aC;uniform mat4 uPV;uniform vec3 uC,uAx,uAy,uN;uniform float uL;out vec2 vUV;out float vK,vFD;
  void main(){float i=float(gl_InstanceID);vK=uL>1.?i/(uL-1.):1.;vec3 p=uC+(aC.x*2.-1.)*uAx+(aC.y*2.-1.)*uAy+uN*(i-(uL-1.)*.5);
  vUV=aC;gl_Position=uPV*vec4(p,1.);vFD=1.+gl_Position.w;}`,
  HEAD+`in vec2 vUV;in float vK,vFD;out vec4 o;uniform sampler2D uT;uniform float uA,uB,uDk,uFC;
  void main(){vec4 c=texture(uT,vUV);float dz=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  if(c.a<.5||uA<dz)discard;o=vec4(c.rgb*mix(1.,mix(.35,1.,vK),uDk)*uB,1.);`+DEPTH+`}`],
 rock:[HEAD+NZ+`layout(location=0) in vec3 aP;layout(location=1) in vec4 aI;layout(location=2) in vec3 aCol;uniform mat4 uPV;uniform vec3 uCam;out vec3 vCol,vW;out float vFD;
  void main(){vec3 d=aP*(1.+.42*(n3(aP*1.6+vec3(fract(aI.x*.0137)*91.,fract(aI.z*.0173)*53.,aI.w))-.5));vW=aI.xyz-uCam+d*aI.w;vCol=aCol;gl_Position=uPV*vec4(vW,1.);vFD=1.+gl_Position.w;}`,
  HEAD+`in vec3 vCol,vW;in float vFD;out vec4 o;uniform vec3 uStar;uniform float uFC;
  void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(n,vW)>0.)n=-n;float l=max(dot(n,normalize(uStar-vW)),0.);o=vec4(vCol*(.07+.98*l),1.);`+DEPTH+`}`],
 ship:[HEAD+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in float aM;uniform mat4 uPV;uniform mat3 uM;uniform vec3 uOff;
  out vec3 vN,vW,vC;out float vM,vFD;void main(){vW=uOff+uM*aP;vN=uM*aN;vC=aC;vM=aM;gl_Position=uPV*vec4(vW,1.);vFD=1.+gl_Position.w;}`,
  HEAD+`in vec3 vN,vW,vC;in float vM,vFD;out vec4 o;uniform vec3 uStar,uEng;uniform float uA,uEngK,uFC;
  void main(){float dz=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);if(uA<dz)discard;
  vec3 n=normalize(vN),V=normalize(-vW);if(dot(n,V)<0.)n=-n;vec3 L=normalize(uStar-vW),Hh=normalize(L+V);float d=max(dot(n,L),0.),fv=max(dot(n,V),0.);vec3 c;
  if(vM<.5)c=vC*(.16+.88*d+.12*fv)+vec3(.35)*pow(max(dot(n,Hh),0.),28.)*d;
  else if(vM<1.5)c=vC*(.18+.55*d)+vec3(.9,.95,1.)*pow(max(dot(n,Hh),0.),70.)*1.4+vec3(.25,.45,.7)*pow(1.-fv,3.)*.45;
  else if(vM<2.5)c=vC;
  else c=mix(vec3(.04,.045,.05),uEng*1.15+.15*uEngK,uEngK);
  o=vec4(min(c,vec3(1.)),1.);`+DEPTH+`}`],
 line:[HEAD+`layout(location=0) in vec3 aP;uniform mat4 uPV;uniform vec3 uCam;out float vFD;void main(){gl_Position=uPV*vec4(aP-uCam,1.);vFD=1.+gl_Position.w;}`,
  HEAD+`in float vFD;out vec4 o;uniform vec4 uCol;uniform float uFC;void main(){o=uCol;`+DEPTH+`}`]
};
function mk(vs,fs){const p=gl.createProgram();for(const [t,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return {p,u};}
const L=(p,n)=>p.u[n]??null;
const u1=(p,n,v)=>gl.uniform1f(L(p,n),v),ui=(p,n,v)=>gl.uniform1i(L(p,n),v),u2=(p,n,a,b)=>gl.uniform2f(L(p,n),a,b),u3=(p,n,v)=>gl.uniform3fv(L(p,n),v),u4=(p,n,v)=>gl.uniform4fv(L(p,n),v),
 m4=(p,n,v)=>gl.uniformMatrix4fv(L(p,n),false,v),m3=(p,n,v)=>gl.uniformMatrix3fv(L(p,n),false,v);
function vao(attrs,index){const v=gl.createVertexArray();gl.bindVertexArray(v);
 for(const [loc,buf,size,stride,off] of attrs){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride,off);}
 if(index)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bindVertexArray(null);return v;}
const buf=(data,usage=gl.STATIC_DRAW,target=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,usage);return b;};

function init(){
 const css=document.createElement('style');css.textContent=`.sv.v3d .sv-top,.sv.v3d .sv-tools,.sv.v3d .sv-info,.sv.v3d .sv-ctx,.sv.v3d .sv-ctx-tab,.sv.v3d .sv-zoom,.sv.v3d .sv-cell,.sv.v3d .sv-hint{display:none!important}
.sv.v3d .sv-radio{z-index:3}#sv3d{position:absolute;inset:0;z-index:2;background:#000;user-select:none}#sv3d[hidden]{display:none}#sv3d canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;outline:none}
#sv3d canvas:active{cursor:grabbing}.s3-p{position:absolute;padding:8px 12px;border:1px solid rgba(120,180,230,.35);border-radius:6px;background:rgba(3,12,24,.78);font-size:12px;line-height:1.45;pointer-events:none}
.s3-tl{top:12px;left:12px;display:flex;align-items:center;gap:12px;pointer-events:auto}.s3-tl b{display:block;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#ffcf6b}.s3-tl span{font-size:16px;letter-spacing:.05em}
.s3-tr{top:12px;right:12px;text-align:right;font-family:Consolas,monospace}.s3-bl{left:12px;bottom:12px;max-width:min(760px,calc(100% - 24px));opacity:.85}
.s3-x{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none;opacity:.45}.s3-x:before,.s3-x:after{content:'';position:absolute;background:#9cd8ff}.s3-x:before{left:8px;top:0;width:2px;height:18px}.s3-x:after{top:8px;left:0;height:2px;width:18px}
.s3-look{position:absolute;left:50%;top:calc(50% + 18px);transform:translateX(-50%);padding:3px 10px;border-radius:12px;background:rgba(3,12,24,.7);font-size:12px;pointer-events:none;white-space:nowrap}.s3-look:empty{display:none}`;
 document.head.appendChild(css);
 root=document.createElement('div');root.id='sv3d';root.hidden=true;
 root.innerHTML=`<canvas tabindex="0" aria-label="3D view of the star system. Drag to look around; W A S D to fly."></canvas><div class="s3-x"></div><div class="s3-look" id="s3-look"></div>
<div class="s3-p s3-tl"><div><b>3D view · experimental</b><span id="s3-name"></span></div><button class="btn" type="button" id="s3-back">Back to map (Esc)</button></div>
<div class="s3-p s3-tr" id="s3-stat"></div>
<div class="s3-p s3-bl">Drag to look · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> fly · <kbd>Space</kbd>/<kbd>E</kbd> up · <kbd>C</kbd>/<kbd>Q</kbd> down · <kbd>Shift</kbd> faster · wheel: speed · <kbd>F</kbd> or click a ship: follow it · <kbd>G</kbd> grid · <kbd>Home</kbd> start view · <kbd>R</kbd> radio</div>`;
 const svEl=$('sv'),c2=$('sv-canvas');svEl.insertBefore(root,c2.nextSibling);
 cv=root.querySelector('canvas');hud={name:$('s3-name'),stat:$('s3-stat'),look:$('s3-look')};$('s3-back').onclick=close;
 gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('nogl');
 ptRange=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]||64;
 P.sky=mk(...SH.sky);P.pts=mk(...SH.pts);P.planet=mk(SH.sphere,SH.planet);P.star=mk(SH.sphere,SH.star);P.ring=mk(SH.sphere,SH.ring);P.glow=mk(...SH.glow);P.card=mk(...SH.card);P.line=mk(...SH.line);P.rock=mk(...SH.rock);P.ship=mk(...SH.ship);
 // geometry
 G.fs=vao([[0,buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),2,0,0]]);
 G.q01=vao([[0,buf(new Float32Array([0,0,1,0,0,1,1,1])),2,0,0]]);
 {const NL=96,NA=48,v=[],ix=[];for(let i=0;i<=NA;i++){const th=i/NA*Math.PI;for(let j=0;j<=NL;j++){const ph=j/NL*TAU;v.push(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph));}}
  for(let i=0;i<NA;i++)for(let j=0;j<NL;j++){const a=i*(NL+1)+j,b=a+NL+1;ix.push(a,b,a+1,a+1,b,b+1);}
  G.sph=vao([[0,buf(new Float32Array(v)),3,0,0]],buf(new Uint16Array(ix),gl.STATIC_DRAW,gl.ELEMENT_ARRAY_BUFFER));G.sphN=ix.length;}
 {const v=[],N=160;for(let i=0;i<=N;i++){const a=i/N*TAU;for(const r of [1.25,2.05])v.push(Math.cos(a)*r,0,Math.sin(a)*r);}G.ring=vao([[0,buf(new Float32Array(v)),3,0,0]]);G.ringN=(N+1)*2;}
 {const NL=14,NA=8,v=[],ix=[];for(let i=0;i<=NA;i++){const th=i/NA*Math.PI;for(let j=0;j<=NL;j++){const ph=j/NL*TAU;v.push(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph));}}
  for(let i=0;i<NA;i++)for(let j=0;j<NL;j++){const a=i*(NL+1)+j,c=a+NL+1;ix.push(a,c,a+1,a+1,c,c+1);}
  G.rb=gl.createBuffer();G.ra=new Float32Array(7*1024);G.rock=gl.createVertexArray();gl.bindVertexArray(G.rock);gl.bindBuffer(gl.ARRAY_BUFFER,buf(new Float32Array(v)));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,G.rb);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,0);gl.vertexAttribDivisor(1,1);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,28,16);gl.vertexAttribDivisor(2,1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf(new Uint16Array(ix),gl.STATIC_DRAW,gl.ELEMENT_ARRAY_BUFFER));gl.bindVertexArray(null);G.rockN=ix.length;}
 G.pb=gl.createBuffer();G.pts=vao([[0,G.pb,3,32,0],[1,G.pb,1,32,12],[2,G.pb,4,32,16]]);G.pa=new Float32Array(8*4096);
 {const r=Math.random,a=[];for(let i=0;i<3500;i++){const z=r()*2-1,t=r()*TAU,q=Math.sqrt(1-z*z),b=Math.pow(r(),3);a.push(q*Math.cos(t)*1e5,z*1e5,q*Math.sin(t)*1e5,1+b*2.2,.75+b*.25,.82+b*.18,1,.35+.65*b);}
  G.sb=buf(new Float32Array(a));G.sky=vao([[0,G.sb,3,32,0],[1,G.sb,1,32,12],[2,G.sb,4,32,16]]);G.skyN=3500;}
 G.lb=gl.createBuffer();G.lines=vao([[0,G.lb,3,0,0]]);G.linesN=0;
 // input
 addEventListener('keydown',onKey,true);addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()),true);addEventListener('blur',()=>keys.clear());
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};cv.setPointerCapture(e.pointerId);cv.focus({preventScroll:true});});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;cam.yaw+=dx*.0035;cam.pitch=Math.max(-1.55,Math.min(1.55,cam.pitch-dy*.0035));});
 cv.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<5){const r=cv.getBoundingClientRect();pickShip((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,true);}drag=null;});
 cv.addEventListener('wheel',e=>{e.preventDefault();const k=Math.pow(1.2,e.deltaY>0?-1:1);if(follow)fdist=Math.max(8,Math.min(5000,fdist/k));else cam.speed=Math.max(20,Math.min(60000,cam.speed*k));},{passive:false});
 inited=true;
}
function onKey(e){if(!SV.v3d)return;const k=e.key.toLowerCase();if(e.target&&e.target.closest&&e.target.closest('input,select,textarea'))return;
 const own=['w','a','s','d','q','e','c',' ','shift','arrowup','arrowdown','arrowleft','arrowright','f','g','home','escape','r'];if(!own.includes(k))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(k==='escape'){if(follow){follow=null;return;}close();return;}
 if(e.repeat&&['f','g','home','r'].includes(k))return;
 if(k==='f'){if(follow)follow=null;else pickShip(0,0,false);return;}
 if(k==='g'){grid=!grid;return;}
 if(k==='home'){follow=null;startView();return;}
 if(k==='r'){if(typeof svRadioSet==='function')svRadioSet(!SVR.on);return;}
 keys.add(k);if(follow&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','q','e','c'].includes(k))follow=null;}

// ---------- camera ----------
function basis(){const cp=Math.cos(cam.pitch),f=[Math.sin(cam.yaw)*cp,Math.sin(cam.pitch),-Math.cos(cam.yaw)*cp],rl=Math.hypot(f[2],f[0])||1,r=[-f[2]/rl,0,f[0]/rl],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];return {f,r,u};}
function lookAt(tx,ty,tz){const dx=tx-cam.x,dy=ty-cam.y,dz=tz-cam.z,d=Math.hypot(dx,dy,dz)||1;cam.pitch=Math.asin(dy/d);cam.yaw=Math.atan2(dx,-dz);}
function startView(){const HY=SV_GRID_HY,HX=SV_GRID_HALF;cam.x=0;cam.y=HY*.42;cam.z=HY*1.25;lookAt(0,0,-HX*.05);cam.speed=Math.max(300,HX/40);}
function persp(asp){const f=1/Math.tan(FOV/2),nf=1/(NEAR-FAR);return new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(FAR+NEAR)*nf,-1,0,0,2*FAR*NEAR*nf,0]);}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;}
const rel=p=>[p[0]-cam.x,p[1]-cam.y,p[2]-cam.z];
const rotX=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,c,s,0,-s,c]);};

// ---------- what is being looked at / followed ----------
function rayDir(nx,ny){const B=basis(),c=cv.clientWidth/Math.max(1,cv.clientHeight),t=Math.tan(FOV/2),d=[B.f[0]+B.r[0]*nx*t*c+B.u[0]*ny*t,B.f[1]+B.r[1]*nx*t*c+B.u[1]*ny*t,B.f[2]+B.r[2]*nx*t*c+B.u[2]*ny*t],l=Math.hypot(...d);return d.map(v=>v/l);}
function pickShip(nx,ny,click){const T=SV.tr;if(!T)return;const d=rayDir(nx,ny);let best=null,ba=click?.05:.1;
 for(const sh of T.ships){if(sh.dead||sh.alpha<=0)continue;const p=[sh.x-cam.x,-cam.y,sh.y-cam.z],l=Math.hypot(...p);if(l<1)continue;const a=Math.acos(Math.max(-1,Math.min(1,(p[0]*d[0]+p[1]*d[1]+p[2]*d[2])/l)));if(a<ba){ba=a;best=sh;}}
 if(best){follow=best;const len=svLen(best);fdist=Math.max(len*7,30);toast(`Following ${best.grp?best.grp.name+' · '+best.call:best.call}. Esc or any move key stops.`);}
 else if(!click)toast('Point the crosshair at a ship (or click one) to follow it.');}
const svLen=sh=>2.75*( // half the earlier size, matching the flat view
(SV_SHIP_KINDS[sh.kind]||SV_SHIP_KINDS.shuttle)[1])*(sh.lm||1)*(sh.scale??1); // real size by class

// ---------- textures ----------
function texFrom(src,w,h,mip=true,wrap=gl.CLAMP_TO_EDGE,old=null){const t=old||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 if(src instanceof Uint8Array)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t;}
// planet surfaces: the same flat surface map the 2D view spins, made a little each frame (nearest planet first)
const PL_R=128;
function planetKey(o){return [o.id,o.style,o.seed,o.habitable?1:0].join('|');}
function planetWork(planets,ms){const t0=performance.now();
 if(!pjob.gen){let best=null,bd=1e18;for(const o of planets){if(ptex.has(planetKey(o)))continue;const d=Math.hypot(o.x-cam.x,o.y-cam.z,cam.y);if(d<bd){bd=d;best=o;}}
  if(!best)return;const star=svLitStar(best.x,best.y),W=Math.round(TAU*PL_R),H=Math.round(Math.PI*PL_R);pjob.id=planetKey(best);pjob.gen=svPlanetRender(best,star,PL_R,svPlanetBase(best,star),null,{W,H});}
 while(performance.now()-t0<ms){const r=pjob.gen.next();if(r.done){const A=r.value,n=A.W*A.H,t0a=new Uint8Array(n*4),t1=new Uint8Array(n*4),t2=new Uint8Array(n*4);
   for(let i=0;i<n;i++){const q=i*4,q3=i*3;t0a[q]=A.rgb[q3];t0a[q+1]=A.rgb[q3+1];t0a[q+2]=A.rgb[q3+2];t0a[q+3]=A.cl[i];t1[q]=A.sp[i];t1[q+1]=A.city[i];t1[q+2]=A.ea[i];t1[q+3]=255;t2[q]=A.e3[q3];t2[q+1]=A.e3[q3+1];t2[q+2]=A.e3[q3+2];t2[q+3]=255;}
   ptex.set(pjob.id,{t:[texFrom(t0a,A.W,A.H,false,gl.REPEAT),texFrom(t1,A.W,A.H,false,gl.REPEAT),texFrom(t2,A.W,A.H,false,gl.REPEAT)],g:A.g});pjob.gen=null;pjob.id=null;return;}}}
// cards: stations, gate rings and planet docking stations drawn by the 2D view's own painters onto a canvas, laid in 3D
function card(key,size,paint,maxAge,t,force){let c=cards.get(key);if(!c){const cn=document.createElement('canvas');cn.width=cn.height=size;c={cn,tex:null,at:-1e9,sig:null};cards.set(key,c);}
 if(!c.tex||force||(maxAge>=0&&t-c.at>maxAge&&cardBudget>0)){cardBudget--;const x=c.cn.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,size,size);try{paint(x);}catch(e){}c.tex=texFrom(c.cn,size,size,true,gl.CLAMP_TO_EDGE,c.tex);c.at=t;}return c;}
let cardBudget=2;
function drawCard(tex,C,Ax,Ay,N,layers,alpha=1,bright=1,dk=1){const p=P.card;gl.bindTexture(gl.TEXTURE_2D,tex);u3(p,'uC',C);u3(p,'uAx',Ax);u3(p,'uAy',Ay);u3(p,'uN',N);u1(p,'uL',layers);u1(p,'uA',alpha);u1(p,'uB',bright);u1(p,'uDk',dk);
 gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,layers);}
function shipTexture(kind,liv){const k=kind+'|'+liv;let t=shipTex.get(k);if(!t){t=texFrom(svShipSprite(kind,liv),128,80);shipTex.set(k,t);}return t;}

// ---------- 3D ship models ----------
// Each ship is built from the same parts, in the same places, as its 2D top-down sprite (svShipSprite in starmap.html):
// the hull outlines become bevelled solid hulls, boxes become blocks, canopies become glass domes, nozzles become
// engine bells, livery stripes and lamps sit on top. Model units are sprite pixels (x forward, y to the side, z up);
// 112 units are the ship's length. Models are built once per design and livery and cached.
const shipMesh=new Map();
function shipModel(kind,liv){
 const pos=[],nrm=[],col=[],mat=[];
 const LIV=SV_SHIP_LIVERIES[liv%SV_SHIP_LIVERIES.length].split(',').map(v=>+v/255),HULL=hexOrRgb(['#a4adb7','#9aa3a8','#b1aba1','#8f9aa6'][liv%4]);
 const sh=(c,f)=>c.map(q=>Math.max(0,Math.min(1,f>=1?q+(1-q)*(f-1):q*f))),H=c=>hexOrRgb(c);
 const vtx=(p,n,c,m)=>{pos.push(p[0],p[1],p[2]);nrm.push(n[0],n[1],n[2]);col.push(c[0],c[1],c[2]);mat.push(m);};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];};
 const tri=(a,b,c,cl,m,hint)=>{let n=nz(crs(sub(b,a),sub(c,a)));if(hint&&n[0]*hint[0]+n[1]*hint[1]+n[2]*hint[2]<0)n=n.map(v=>-v);vtx(a,n,cl,m);vtx(b,n,cl,m);vtx(c,n,cl,m);};
 const quad=(a,b,c,d,cl,m,hint)=>{tri(a,b,c,cl,m,hint);tri(a,c,d,cl,m,hint);};
 const area=P=>{let A=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];}return A/2;};
 const earcut=P=>{const n=P.length,idx=[...Array(n).keys()],out=[],ccw=area(P)>0,cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const inside=(p,a,b,c)=>{const d1=cr(a,b,p),d2=cr(b,c,p),d3=cr(c,a,p);return ccw?(d1>=0&&d2>=0&&d3>=0):(d1<=0&&d2<=0&&d3<=0);};
  let guard=0;while(idx.length>3&&guard++<500){let cut=false;for(let i=0;i<idx.length;i++){const i0=idx[(i+idx.length-1)%idx.length],i1=idx[i],i2=idx[(i+1)%idx.length],a=P[i0],b=P[i1],c=P[i2],k=cr(a,b,c);
    if(ccw?k<=1e-9:k>=-1e-9)continue;let ok=true;for(const j of idx){if(j===i0||j===i1||j===i2)continue;if(inside(P[j],a,b,c)){ok=false;break;}}
    if(ok){out.push([i0,i1,i2]);idx.splice(i,1);cut=true;break;}}
   if(!cut)break;}
  if(idx.length>=3)for(let i=1;i<idx.length-1;i++)out.push([idx[0],idx[i],idx[i+1]]);return out;};
 const inset=(P,d)=>{if(!d)return P.map(p=>[p[0],p[1]]);const s=area(P)>0?1:-1,n=P.length;
  return P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],e1=nz([p[0]-a[0],p[1]-a[1],0]),e2=nz([b[0]-p[0],b[1]-p[1],0]),n1=[e1[1]*s,-e1[0]*s],n2=[e2[1]*s,-e2[0]*s];
   let m=[n1[0]+n2[0],n1[1]+n2[1]];const ml=Math.hypot(...m)||1;m=[m[0]/ml,m[1]/ml];const k=Math.min(2.2,1/Math.max(.45,m[0]*n1[0]+m[1]*n1[1]));return [p[0]-m[0]*d*k,p[1]-m[1]*d*k];});};
 // a solid with this top-down outline from z0 to z1, its top and bottom edges bevelled by d
 const prism=(P,z0,z1,c,d=2,m=0)=>{const n=P.length,s=area(P)>0?1:-1,bv=Math.min(d,(z1-z0)*.35),I=inset(P,d),rings=d?[[I,z0],[P,z0+bv],[P,z1-bv],[I,z1]]:[[P,z0],[P,z1]];
  for(let r=0;r<rings.length-1;r++){const [A,za]=rings[r],[B,zb]=rings[r+1];for(let i=0;i<n;i++){const j=(i+1)%n,ex=P[j][0]-P[i][0],ey=P[j][1]-P[i][1],hint=[ey*s,-ex*s,(r===0?-1:r===rings.length-2?1:0)*Math.hypot(ex,ey)*.5];
   quad([A[i][0],A[i][1],za],[A[j][0],A[j][1],za],[B[j][0],B[j][1],zb],[B[i][0],B[i][1],zb],c,m,hint);}}
  const T=earcut(I);for(const [a,b,e] of T){tri([I[a][0],I[a][1],z1],[I[b][0],I[b][1],z1],[I[e][0],I[e][1],z1],c,m,[0,0,1]);tri([I[a][0],I[a][1],z0],[I[b][0],I[b][1],z0],[I[e][0],I[e][1],z0],sh(c,.8),m,[0,0,-1]);}};
 const box=(cx,cy,w,h,z0,z1,c,d=1.2,m=0)=>prism([[cx-w/2,cy-h/2],[cx+w/2,cy-h/2],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]],z0,z1,c,Math.min(d,w*.3,h*.3),m);
 // a bar from one point to another (miner arm, train spine)
 const bar=(x0,y0,x1,y1,w,z0,z1,c)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,px=-dy/l*w/2,py=dx/l*w/2;prism([[x0+px,y0+py],[x1+px,y1+py],[x1-px,y1-py],[x0-px,y0-py]],z0,z1,c,Math.min(.8,w*.25));};
 // half (or whole) ellipsoid: canopies, turrets, ore, the drill head
 const dome=(cx,cy,rx,ry,z0,hz,c,m=1,full=false)=>{const NA=14,NB=5,P=(i,j)=>{const a=i/NA*Math.PI*2,b=(full?-1+2*j/NB:j/NB)*Math.PI/2,cb=Math.cos(b),sb=Math.sin(b);
   return [[cx+Math.cos(a)*cb*rx,cy+Math.sin(a)*cb*ry,z0+sb*hz],nz([Math.cos(a)*cb/rx,Math.sin(a)*cb/ry,sb/hz])];};
  for(let i=0;i<NA;i++)for(let j=0;j<NB;j++){const A=P(i,j),B=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1);for(const v of [A,B,C,A,C,D])vtx(v[0],v[1],c,m);}};
 // an engine bell along x, open end at x0 (glows with the ship's engine colour)
 const nozzle=(cx,cy,w,h,zc=0)=>{const x0=cx-w,x1=cx,ry=h/2,rz=h/2*.85,N=12,dark=H('#3a4048');
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,p=(x,t,k)=>[x,cy+Math.cos(t)*ry*k,zc+Math.sin(t)*rz*k],na=[0,Math.cos(a),Math.sin(a)],nb=[0,Math.cos(b),Math.sin(b)];
   const A=p(x0,a,1.12),B=p(x0,b,1.12),C=p(x1,b,1),D=p(x1,a,1);vtx(A,na,dark,0);vtx(B,nb,dark,0);vtx(C,nb,dark,0);vtx(A,na,dark,0);vtx(C,nb,dark,0);vtx(D,na,dark,0);
   tri([x0+.6,cy,zc],p(x0+.6,a,.9),p(x0+.6,b,.9),dark,3,[-1,0,0]);tri([x1,cy,zc],p(x1,a,1),p(x1,b,1),dark,0,[1,0,0]);}};
 const lamp=(cx,cy,z,c)=>box(cx,cy,2.6,2.6,z,z+1.6,H(c),.3,2);
 const L=LIV,hc=HULL,glass=H('#2f5f8c');
 switch(kind){
  case 'shuttle':prism([[-36,-16],[2,-20],[30,-14],[46,-5],[48,0],[46,5],[30,14],[2,20],[-36,16],[-40,8],[-40,-8]],-7,7,hc,3);
   for(const s of[-1,1])prism([[-26,s*16],[4,s*18],[-6,s*30],[-30,s*31]],-2,1.6,sh(hc,.9),1);box(-8,0,44,5,6.6,7.4,L,.4);dome(32,0,10,7,5.4,4.6,glass);nozzle(-38,0,6,14);
   lamp(-20,-30,1.4,'#ff5040');lamp(-20,30,1.4,'#40ff80');break;
  case 'courier':prism([[-34,-6],[18,-8],[50,-2],[52,0],[50,2],[18,8],[-34,6]],-4.5,4.5,hc,2);
   for(const s of[-1,1]){prism([[-30,s*6],[6,s*8],[-8,s*30],[-24,s*34],[-34,s*22]],-1.5,1.5,sh(hc,.92),.8);box(-30,s*13,26,9,-4.5,4.5,sh(hc,.8),2);box(-15,s*26,10,4,1.4,2,L,.3);}
   dome(24,0,12,5,3,3.6,glass);box(-10,0,32,3,4.2,4.9,L,.3);nozzle(-42,-13,6,7);nozzle(-42,13,6,7);lamp(-24,-34,.6,'#ff5040');lamp(-24,34,.6,'#40ff80');break;
  case 'transport':box(-2,0,60,14,-6,6,sh(hc,.85),2);for(const s of[-1,1])for(const cx of[-20,8])box(cx,s*15,24,14,-7,7,s<0?L:sh(hc,1.05),1.6);
   prism([[26,-14],[42,-12],[52,-4],[52,4],[42,12],[26,14]],-7,7,hc,2.5);dome(44,0,6,8,5,4,glass);box(-40,0,16,26,-8,8,sh(hc,.9),2.5);box(-40,0,8,26,7.6,8.4,L,.3);nozzle(-48,-9,5,8);nozzle(-48,9,5,8);
   lamp(-40,-14,8,'#ff5040');lamp(-40,14,8,'#40ff80');break;
  case 'freighter':box(-4,0,74,18,-8,8,sh(hc,.85),2);for(const s of[-1,1]){box(-4,s*24,80,14,-9,9,sh(hc,1.02),2.5);box(26,s*24,8,14,8.6,9.4,L,.3);}
   for(let i=0;i<4;i++)box(-29.5+i*16,0,13,12,7.5,13,H(['#7a6a52','#5c6c80','#8a5a48','#667a58'][(i+liv)%4]),.8);
   prism([[34,-12],[48,-9],[54,0],[48,9],[34,12]],-8,8,hc,2.5);dome(46,0,5,6,6,4,glass);box(-48,0,10,56,-10,10,sh(hc,.8),2);nozzle(-52,-22,5,9);nozzle(-52,22,5,9);nozzle(-52,0,5,9);break;
  case 'train':bar(-48,0,44,0,5,-2.2,2.2,H('#4b525b'));
   for(let i=0;i<4;i++)box(-30+i*18,0,15,20,-8,8,H(['#7a6a52','#5c6c80','#8a5a48','#667a58','#7d7f86'][(i+liv)%5]),1);
   prism([[42,-9],[52,-6],[56,0],[52,6],[42,9],[40,0]],-6,6,hc,2);dome(50,0,4,5,4.4,3,glass);box(43,0,4,18,5.6,6.4,L,.3);box(-46,0,12,18,-6,6,sh(hc,.85),2.5);nozzle(-52,-6,4,6);nozzle(-52,6,4,6);break;
  case 'liner':prism([[-48,-12],[30,-13],[48,-8],[56,0],[48,8],[30,13],[-48,12]],-8,8,hc,3.5);for(const y of[-7,7])box(-2,y,84,2.5,7.6,8.3,L,.3);
   for(let i=0;i<14;i++){const wx=-38.9+i*5.6;box(wx,-3.7,2.2,1.6,7.7,8.4,[1,.93,.75],.2,2);box(wx,3.8,2.2,1.6,7.7,8.4,[1,.93,.75],.2,2);for(const s of[-1,1])box(wx,s*12.6,2.2,.6,1.2,2.8,[1,.93,.75],.1,2);}
   prism([[10,-8],[34,-8],[40,0],[34,8],[10,8]],7.5,13,sh(hc,1.1),2);dome(36,0,5,4,11,3,glass);for(const s of[-1,1])prism([[-40,s*12],[-24,s*12],[-34,s*24],[-46,s*24]],-2,2,sh(hc,.85),.8);
   nozzle(-48,-10,6,6);nozzle(-48,0,6,6);nozzle(-48,10,6,6);lamp(-40,-24,1,'#ff5040');lamp(-40,24,1,'#40ff80');break;
  case 'fighter':prism([[52,0],[22,-6],[-6,-30],[-26,-30],[-20,-9],[-38,-9],[-38,9],[-20,9],[-26,30],[-6,30],[22,6]],-2,2,hc,1.2);
   prism([[52,0],[22,-6],[-20,-9],[-38,-9],[-38,9],[-20,9],[22,6]],-5,5,hc,2.5);box(0,0,60,3,4.6,5.3,L,.3);dome(20,0,9,4,3.6,3.6,glass);
   for(const s of[-1,1]){box(-15,s*27,14,3,1.8,2.4,L,.3);nozzle(-38,s*5,5,6);}lamp(-18,-30,1.4,'#ff5040');lamp(-18,30,1.4,'#40ff80');break;
  case 'bomber':prism([[42,0],[26,-10],[-4,-38],[-32,-38],[-28,-13],[-40,-13],[-40,13],[-28,13],[-32,38],[-4,38],[26,10]],-2.5,2.5,hc,1.4);
   prism([[42,0],[26,-10],[-28,-13],[-40,-13],[-40,13],[-28,13],[26,10]],-7,7,hc,3);
   for(const s of[-1,1]){box(-12,s*22,20,8,2,6,sh(hc,.7),1.5);box(-12,s*22,16,4,5.7,6.3,H('#4a3a2a'),.3);}box(-2,0,64,4,6.6,7.4,L,.3);dome(28,0,8,4.5,5,4,glass);
   nozzle(-40,-12,5,7);nozzle(-40,0,5,7);nozzle(-40,12,5,7);lamp(-30,-38,1.6,'#ff5040');lamp(-30,38,1.6,'#40ff80');break;
  case 'strike':prism([[54,0],[34,-5],[-30,-9],[-42,-6],[-42,6],[-30,9],[34,5]],-5,5,hc,2.4);
   for(const s of[-1,1]){prism([[-6,s*8],[-26,s*28],[-38,s*26],[-28,s*8]],-1.5,1.5,sh(hc,.9),.8);prism([[30,s*5],[22,s*14],[16,s*14],[18,s*5]],-1,1,sh(hc,.95),.6);box(-26,s*22,8,3,1.3,1.9,L,.3);}
   dome(30,0,8,3.5,3.4,3,glass);box(-8,0,56,2.5,4.5,5.2,L,.3);nozzle(-42,0,6,8);lamp(-32,-26,1,'#ff5040');lamp(-32,26,1,'#40ff80');break;
  case 'gunboat':prism([[-40,-14],[10,-18],[44,-6],[50,0],[44,6],[10,18],[-40,14]],-8,8,hc,3);
   for(const s of[-1,1]){box(-18,s*22,40,10,-6,6,sh(hc,.85),2);dome(-4,s*22,3.2,3.2,6,2.6,H('#5a626c'),0);box(4,s*22,12,2,6.6,8.2,H('#2b3138'),.3);}
   dome(8,0,6,6,8,4,H('#5a626c'),0);box(19,0,18,2.4,9.4,11.6,H('#2b3138'),.4);dome(30,0,8,5,6,4,glass);box(-17,0,34,4,7.6,8.4,L,.3);nozzle(-40,-16,8,8);nozzle(-40,16,8,8);break;
  case 'miner':box(-6,-2,44,22,-8,8,sh(hc,.9),2.5);prism([[-26,-12],[6,-12],[2,8],[-22,8]],7.5,10,H('#6a5a46'),.8);
   for(let i=0;i<7;i++)dome(-20+i*3.5,-6+(i%3)*4,2.2,2.2,10,1.8,H('#8f7b5e'),0);
   prism([[16,-12],[34,-10],[44,-2],[44,6],[34,12],[16,12]],-7,7,hc,2.5);dome(36,1,6,6,5,4,glass);bar(10,12,30,22,3,-1,2.5,H('#4a525a'));bar(30,22,48,18,3,-1,2.5,H('#4a525a'));
   dome(48,18,3,3,.75,3,H('#c9a640'),0,true);box(-34,1,14,24,-7,7,L,2);nozzle(-42,-6,5,7);nozzle(-42,8,5,7);break;
  default:prism([[-36,-16],[30,-14],[48,0],[30,14],[-36,16]],-7,7,hc,3);
 }
 return {p:new Float32Array(pos),n:new Float32Array(nrm),c:new Float32Array(col),m:new Float32Array(mat),count:pos.length/3};
}
function shipMeshFor(kind,liv){const k=kind+'|'+liv;let g=shipMesh.get(k);if(g)return g;const M=shipModel(kind,liv);
 g={vao:vao([[0,buf(M.p),3,0,0],[1,buf(M.n),3,0,0],[2,buf(M.c),3,0,0],[3,buf(M.m),1,0,0]]),n:M.count};shipMesh.set(k,g);return g;}
// draw one ship model: centre (x, y) in the sector, heading a, length len (map units), engine colour and strength
function drawShipModel(kind,liv,x,y,a,len,alpha,eng,engK){const p=P.ship,g=shipMeshFor(kind,liv),k=len/112,c=Math.cos(a),s=Math.sin(a);
 m3(p,'uM',new Float32Array([c*k,0,s*k,-s*k,0,c*k,0,k,0]));u3(p,'uOff',rel(W3(x,y,0)));u1(p,'uA',alpha);u3(p,'uEng',eng);u1(p,'uEngK',engK);
 gl.bindVertexArray(g.vao);gl.drawArrays(gl.TRIANGLES,0,g.n);}

function sectorChanged(s){sid=s.id;follow=null;for(const c of cards.values())gl.deleteTexture(c.tex);cards.clear();
 const HX=SV_GRID_HALF,HY=SV_GRID_HY,v=[];for(let x=-HX;x<=HX+1;x+=SV_CELL)v.push(x,0,-HY,x,0,HY);for(let z=-HY;z<=HY+1;z+=SV_CELL)v.push(-HX,0,z,HX,0,z);
 gl.bindBuffer(gl.ARRAY_BUFFER,G.lb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);G.linesN=v.length/3;startView();}

// ---------- one frame (called by the sector view's frame loop while the 3D view is open) ----------
function frame(s,it,gates,T,t,dt){
 if(!gl)return;if(sid!==s.id)sectorChanged(s);hud.name.textContent=s.name;
 const dpr=Math.min(1.5,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
 const stars=SV.starsNow||svStars(s),planets=it.objects.filter(o=>o.type==='planet');
 // fly
 if(follow&&(follow.dead||!T.ships.includes(follow))){toast(`${follow.call} ${follow.mode==='jump'?'left the system':'docked'}.`);follow=null;}
 let B=basis();
 if(follow){const tx=follow.x,tz=follow.y;cam.x=tx-B.f[0]*fdist;cam.y=-B.f[1]*fdist;cam.z=tz-B.f[2]*fdist;}
 else{const sp=cam.speed*(keys.has('shift')?5:1)*dt,m=(a,b)=>(keys.has(a)||keys.has(b)?1:0);const fw=m('w','arrowup')-m('s','arrowdown'),st=m('d','arrowright')-m('a','arrowleft'),up=m(' ','e')-m('c','q');
  cam.x+=(B.f[0]*fw+B.r[0]*st)*sp;cam.y+=(B.f[1]*fw+up)*sp;cam.z+=(B.f[2]*fw+B.r[2]*st)*sp;}
 for(const q of stars){const d=Math.hypot(cam.x-q.x,cam.y,cam.z-q.y),m=q.r*1.03;if(d<m){const k=m/d;cam.x=q.x+(cam.x-q.x)*k;cam.y*=k;cam.z=q.y+(cam.z-q.y)*k;}}
 for(const o of planets){const d=Math.hypot(cam.x-o.x,cam.y,cam.z-o.y),m=o.size*1.02+NEAR*4;if(d<m&&d>0){const k=m/d;cam.x=o.x+(cam.x-o.x)*k;cam.y*=k;cam.z=o.y+(cam.z-o.y)*k;}}
 const lim=SV_GRID_HALF*2.5;cam.x=Math.max(-lim,Math.min(lim,cam.x));cam.z=Math.max(-lim,Math.min(lim,cam.z));cam.y=Math.max(-lim,Math.min(lim,cam.y));
 B=basis();const {f,r,u}=B,V=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,0,0,0,1]),PV=mul(persp(cv.width/Math.max(1,cv.height)),V),V3=new Float32Array([r[0],u[0],-f[0],r[1],u[1],-f[1],r[2],u[2],-f[2]]);
 const K=cv.height/(2*Math.tan(FOV/2));
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 // sky: nebula and distant stars
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.BLEND);
 {const p=P.sky,bg=it.bg||{},c1=rgb((NEBULA_COLORS[bg.color]||NEBULA_COLORS.violet)[1]),c2=rgb((NEBULA_COLORS[bg.accent]||NEBULA_COLORS.azure)[1]);gl.useProgram(p.p);
  u3(p,'uR',r);u3(p,'uU',u);u3(p,'uF',f);u3(p,'uC1',c1);u3(p,'uC2',c2);u2(p,'uT',Math.tan(FOV/2)*cv.width/Math.max(1,cv.height),Math.tan(FOV/2));u1(p,'uDen',bg.color==='none'?0:Math.min(1,(bg.density??.6)*1.3));u1(p,'uSeed',(svHash(s.id)%1000)/37);
  gl.bindVertexArray(G.fs);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 {const p=P.pts;gl.useProgram(p.p);m4(p,'uPV',PV);m3(p,'uV',V3);ui(p,'uMode',2);u1(p,'uFC',FC);u3(p,'uCam',[0,0,0]);u3(p,'uStar',[0,0,0]);gl.bindVertexArray(G.sky);gl.drawArrays(gl.POINTS,0,G.skyN);}
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
 const sc=starColor(s),glow=rgb(sc.glow),core=hexOrRgb(sc.core);
 // stars
 {const p=P.star;gl.useProgram(p.p);m4(p,'uPV',PV);u3(p,'uGlow',glow);u3(p,'uCore',core);u1(p,'uT',t);u1(p,'uFC',FC);m3(p,'uRot',rotX(0));gl.bindVertexArray(G.sph);
  for(const q of stars){u3(p,'uOff',rel(W3(q.x,q.y)));u1(p,'uR',q.r);gl.drawElements(gl.TRIANGLES,G.sphN,gl.UNSIGNED_SHORT,0);}}
 // planets and moons
 planetWork(planets,7);
 {const p=P.planet;gl.useProgram(p.p);m4(p,'uPV',PV);u1(p,'uFC',FC);ui(p,'uT0',0);ui(p,'uT1',1);ui(p,'uT2',2);gl.bindVertexArray(G.sph);
  for(const o of planets){const pal=(PLANET_PAL[o.style]||PLANET_PAL.rocky).map(rgb),T3=ptex.get(planetKey(o)),g=T3?T3.g:null,st=svLitStar(o.x,o.y),thin=['barren','shattered','rocky','crystal','destroyed'].includes(o.style),giant=SV_GIANTS.includes(o.style);
   const spv=svSpinSpeed(o,it),per=spv>0?svSpinPeriod(spv):0,tilt=g?Math.atan2(g.stl,g.ct):((o.seed%100)/100-.5)*.5;
   u3(p,'uOff',rel(W3(o.x,o.y)));u1(p,'uR',o.size);m3(p,'uRot',rotX(tilt));u3(p,'uStar',rel(W3(st.x,st.y)));u1(p,'uHas',T3?1:0);u3(p,'uBase',pal[0]);u3(p,'uAtm',g?g.atm.map(v=>v/255):pal[3]);
   u1(p,'uAtmK',g?g.atmK:thin?.12:o.style==='city'?.5:giant?.45:.75);u3(p,'uCloud',g?g.cloudC.map(v=>v/255):[.92,.94,.96]);u1(p,'uGiant',giant?1:0);u1(p,'uPh',per?(Date.now()/1000/per)%1:0);
   if(T3)for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T3.t[i]);}
   gl.drawElements(gl.TRIANGLES,G.sphN,gl.UNSIGNED_SHORT,0);}
  gl.activeTexture(gl.TEXTURE0);}
 // cards: stations, planet docks, gate rings and ships
 cardBudget=2;const p=P.card;gl.useProgram(p.p);m4(p,'uPV',PV);u1(p,'uFC',FC);ui(p,'uT',0);gl.bindVertexArray(G.q01);
 for(const o of it.objects){if(o.type!=='station'&&o.type!=='control')continue;const size=svStR(o),z=90/size,half=256/z,lt=svLitStar(o.x,o.y);
  const c=card('st:'+o.id+'|'+o.style+'|'+o.size,512,x=>{SV.light=Math.atan2(lt.y-o.y,lt.x-o.x);svDrawStation(x,o,256,256,z,t);},.45,t);
  drawCard(c.tex,rel(W3(o.x,o.y)),[half,0,0],[0,0,half],[0,size*.16/9,0],10);}
 for(const o of planets)for(const d of svDocks(o)){const st=T.ports.get(d.key),z=1/SV_DOCK_K,half=64/z,sig=st?Math.round(st.d*10):0;let c=cards.get('pd:'+d.key);
  c=card('pd:'+d.key,128,x=>svDrawDock(x,d,st,64,64,z,t),-1,t,!c||c.sig!==sig);c.sig=sig;drawCard(c.tex,rel(W3(d.body[0],d.body[1])),[half,0,0],[0,0,half],[0,half*.25/5,0],6);}
 for(const o of planets)if(o.moors){const ms=svMoors(o);for(let i=0;i<ms.length;i+=4){const d=ms[i],busy=ms.slice(i,i+4).map(b=>!!(T.ports.get(b.key)||{}).busy),sig=busy.join(','),z=5,half=64/z;let c=cards.get('pm:'+d.key); // mooring stations
  c=card('pm:'+d.key,128,x=>svDrawMoorStn(x,64,64,d.sa,z,t,busy),-1,t,!c||c.sig!==sig);c.sig=sig;drawCard(c.tex,rel(W3(d.cx,d.cy)),[half,0,0],[0,0,half],[0,.3,0],6);}}
 for(const g of gates){const col=LANE_CONDITIONS[g.cond].colors[1],lt=svLitStar(g.x,g.y),a=g.angle,half=1.28*SV_GATE_SIZE;
  for(const rg of svRings(g)){const st=T.ports.get(rg.key),charge=g.cond==='closed'?0:st?1-Math.min(1,st.cool/SV_RING_CHARGE):1,dd=st?st.d:0,sig=Math.round(dd*12)+'|'+Math.round(charge*6);let c=cards.get('gr:'+rg.key);
   c=card('gr:'+rg.key,256,x=>{SV.light=Math.atan2(lt.y-g.y,lt.x-g.x);svDrawRing(x,{...g,angle:-Math.PI/2},128,128,100,t+rg.i*1.7,col,charge,dd,svHash(rg.key));},-1,t,!c||c.sig!==sig);c.sig=sig;
   drawCard(c.tex,rel(W3(rg.x,rg.y,0)),[-Math.sin(a)*half,0,Math.cos(a)*half],[0,-half,0],[Math.cos(a)*SV_GATE_SIZE*.06,0,Math.sin(a)*SV_GATE_SIZE*.06],6,1,1,0);}}
 // ships: solid 3D models matching their 2D designs (traffic, and the static example ships), skipped when under ~2 pixels long
 {const ps=P.ship;gl.useProgram(ps.p);m4(ps,'uPV',PV);u1(ps,'uFC',FC);
  const one=(kind,liv,x,y,a,len,alpha,eng,engK)=>{const d=Math.hypot(x-cam.x,cam.y,y-cam.z);if(len*K/Math.max(d,1)<2)return;const lt=svLitStar(x,y);u3(ps,'uStar',rel(W3(lt.x,lt.y)));drawShipModel(kind,liv,x,y,a,len,alpha,eng,engK);};
  for(const sh of T.ships){if(sh.dead||sh.alpha<=0)continue;const cru=sh.cruise&&sh.speed>.2,idle=(sh.mode==='queue'||sh.mode==='moored')&&!(sh.speed>0);
   one(sh.kind||'shuttle',sh.liv||0,sh.x,sh.y,sh.ang,svLen(sh),Math.min(1,sh.alpha),rgb(sh.col||'170,210,255'),idle?.12:cru?1:sh.chg>0?.7:.4);}
  for(const o of it.objects)if(o.type==='ship')one(o.kind,o.liv||0,o.x,o.y,(o.rot||0)*Math.PI/180,o.len/15,1,[.6,.75,1],0);
  gl.useProgram(p.p);gl.bindVertexArray(G.q01);}
 // asteroids (fields, belts and single rocks) and lights (ship engines, buoys) as points
 let n=0;const pa=()=>{if((n+1)*8>G.pa.length){const b=new Float32Array(G.pa.length*2);b.set(G.pa);G.pa=b;}return G.pa;},put=(x,y,z,sz,cr,cg,cb,ca)=>{const A=pa(),q=n*8;A[q]=x;A[q+1]=y;A[q+2]=z;A[q+3]=sz;A[q+4]=cr;A[q+5]=cg;A[q+6]=cb;A[q+7]=ca;n++;};
 const rot=0,RK=40; // belts hold still
 let nb=0;const big=(x,y,z,r,cr,cg,cb)=>{if(nb>=1024)return false;const A=G.ra,q=nb*7;A[q]=x;A[q+1]=y;A[q+2]=z;A[q+3]=r;A[q+4]=cr;A[q+5]=cg;A[q+6]=cb;nb++;return true;},
  rock=(x,y,z,r,cr,cg,cb)=>{const d=Math.hypot(x-cam.x,y-cam.y,z-cam.z);if(d<r*1.05)return;if(r*2*K/d>RK&&big(x,y,z,r,cr,cg,cb))return;put(x,y,z,r*2,cr,cg,cb,1);}; // near rocks are drawn as lumpy meshes
 for(const o of it.objects){if(o.type==='asteroid'){const pl=(SV_ROCK_STYLES[o.style]||SV_ROCK_STYLES.rocky)[1][0];rock(o.x,0,o.y,o.size,pl[0]/255,pl[1]/255,pl[2]/255);continue;}
  if(o.type!=='cluster')continue;const set=svRockSet(o),pal=(SV_ROCK_STYLES[o.style]||SV_ROCK_STYLES.rocky)[1],fr=(o.rot||0)*Math.PI/180,cf=Math.cos(fr),sf=Math.sin(fr);let i=0;
  for(const q of set.pts){i++;const hh=(((i*2654435761)>>>0)/4294967296)-.5,cc=pal[[0,0,2,1][q.v%4]];let wx,wy,hy;
   if(set.belt){[wx,wy]=svBeltXY(o,set.R,q.a+(o.arc>=360?rot:0),q.off);hy=hh*o.spread*.3;}else{wx=o.x+q.x*cf-q.y*sf;wy=o.y+q.x*sf+q.y*cf;hy=hh*o.spread*.35;}
   rock(wx,hy,wy,q.r,cc[0]/255*.95,cc[1]/255*.95,cc[2]/255*.95);}}
 const nRock=n;
 for(const sh of T.ships){if(sh.dead||sh.alpha<=0)continue;const len=svLen(sh),c=Math.cos(sh.ang),s2=Math.sin(sh.ang),cr=rgb(sh.col||'170,210,255'),cru=sh.cruise&&sh.speed>.2,chg=sh.chg>0;
  put(sh.x-c*len*.5,.4,sh.y-s2*len*.5,len*(cru?1.6:chg?1.1:.7),cr[0]*.6+.4,cr[1]*.6+.4,cr[2]*.6+.4,Math.min(1,sh.alpha)*(cru?.95:chg?.7:.45));
  if(cru)put(sh.x-c*len*1.6,.4,sh.y-s2*len*1.6,len*2.4,cr[0],cr[1],cr[2],.35);}
 for(const o of it.objects)if(o.type==='buoy'){const on=(t*1.3+(o.seed%7))%2<.3;put(o.x,0,o.y,on?60:30,1,.76,.35,on?.9:.3);}
 gl.bindBuffer(gl.ARRAY_BUFFER,G.pb);gl.bufferData(gl.ARRAY_BUFFER,G.pa.subarray(0,n*8),gl.DYNAMIC_DRAW);gl.bindVertexArray(G.pts);
 {const p=P.pts,lt=stars[0];gl.useProgram(p.p);m4(p,'uPV',PV);m3(p,'uV',V3);u3(p,'uCam',[cam.x,cam.y,cam.z]);u3(p,'uStar',[lt.x,0,lt.y]);u1(p,'uK',K);u1(p,'uFC',FC);
  ui(p,'uMode',0);u1(p,'uMin',1);u1(p,'uMax',Math.min(ptRange,RK+4));if(nRock)gl.drawArrays(gl.POINTS,0,nRock);
  if(nb){const pr=P.rock;gl.useProgram(pr.p);m4(pr,'uPV',PV);u3(pr,'uCam',[cam.x,cam.y,cam.z]);u3(pr,'uStar',rel(W3(lt.x,lt.y)));u1(pr,'uFC',FC);gl.bindBuffer(gl.ARRAY_BUFFER,G.rb);gl.bufferData(gl.ARRAY_BUFFER,G.ra.subarray(0,nb*7),gl.DYNAMIC_DRAW);
   gl.bindVertexArray(G.rock);gl.drawElementsInstanced(gl.TRIANGLES,G.rockN,gl.UNSIGNED_SHORT,0,nb);gl.useProgram(p.p);gl.bindVertexArray(G.pts);}
  // grid, rings and glows: blended, no depth writes
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);ui(p,'uMode',1);u1(p,'uMin',1.6);u1(p,'uMax',Math.min(ptRange,40));if(n>nRock)gl.drawArrays(gl.POINTS,nRock,n-nRock);}
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 if(grid&&G.linesN){const p=P.line;gl.useProgram(p.p);m4(p,'uPV',PV);u3(p,'uCam',[cam.x,cam.y,cam.z]);u1(p,'uFC',FC);u4(p,'uCol',[.55,.78,1,.07]);gl.bindVertexArray(G.lines);gl.drawArrays(gl.LINES,0,G.linesN);}
 {const p=P.ring;gl.useProgram(p.p);m4(p,'uPV',PV);u1(p,'uFC',FC);gl.bindVertexArray(G.ring);
  for(const o of planets){if(!o.rings)continue;const pal=(PLANET_PAL[o.style]||PLANET_PAL.rocky).map(rgb),T3=ptex.get(planetKey(o)),g=T3?T3.g:null,st=svLitStar(o.x,o.y),tilt=(g?Math.atan2(g.stl,g.ct):0)+.35;
   u3(p,'uOff',rel(W3(o.x,o.y)));u1(p,'uR',o.size);m3(p,'uRot',rotX(tilt));u3(p,'uStar',rel(W3(st.x,st.y)));u3(p,'uP0',pal[0]);u3(p,'uP2',pal[2]);u1(p,'uSeed',o.seed%97);gl.drawArrays(gl.TRIANGLE_STRIP,0,G.ringN);}}
 gl.blendFunc(gl.ONE,gl.ONE);
 {const p=P.glow;gl.useProgram(p.p);m4(p,'uPV',PV);u1(p,'uFC',FC);u3(p,'uRt',r);u3(p,'uUp',u);u3(p,'uGlow',glow);gl.bindVertexArray(G.fs);
  for(const q of stars){u3(p,'uC',rel(W3(q.x,q.y)));u1(p,'uS',q.r*1.9);u1(p,'uIn',.5);u1(p,'uA',.55);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);u1(p,'uS',q.r*5);u1(p,'uIn',.15);u1(p,'uA',.12);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 // HUD
 if(t-hudT>.25){hudT=t;const sq=v=>(v/SV_CELL).toFixed(v<SV_CELL*10?2:1);const inside=Math.abs(cam.x)<SV_GRID_HALF&&Math.abs(cam.z)<SV_GRID_HY;
  hud.stat.innerHTML=`${follow?`Following <b>${esc(follow.grp?follow.grp.name+' · '+follow.call:follow.call)}</b><br>`:''}Square ${inside?svCell(cam.x,cam.z):'outside the grid'} · height ${sq(cam.y)}<br>Speed ${sq(cam.speed)} squares/s${keys.has('shift')?' ×5':''}`;}
 if(t-lookT>.2){lookT=t;let best=null,ba=.035;const cand=[...stars.map(q=>[s.name+(q.label?' '+q.label:''),q.x,0,q.y,q.r]),...it.objects.filter(o=>o.type!=='buoy'&&o.type!=='cluster').map(o=>[svName(o,s),o.x,0,o.y,o.type==='planet'?o.size:svStR(o)||50]),...gates.map(g=>['Gate to '+g.to.name,g.x,0,g.y,SV_GATE_SIZE*2])];
  for(const [nm,x,y,z,rr] of cand){const p=[x-cam.x,y-cam.y,z-cam.z],l=Math.hypot(...p);if(l<1)continue;const a=Math.acos(Math.max(-1,Math.min(1,(p[0]*f[0]+p[1]*f[1]+p[2]*f[2])/l)))-Math.asin(Math.min(1,rr/l));if(a<ba){ba=a;best=[nm,l];}}
  hud.look.textContent=best?`${best[0]} · ${(best[1]/SV_CELL).toFixed(1)} squares`:'';}
}

function open(){
 try{if(!inited)init();}catch(e){console.error('3D view',e);window.SV3D_ERR=String(e&&e.message||e);toast('The 3D view needs WebGL 2, which this browser or device does not offer.');if(root)root.remove();root=null;inited=false;gl=null;return;}
 const s=svSys();if(!s)return;SV.v3d=true;$('sv').classList.add('v3d');root.hidden=false;keys.clear();if(sid!==s.id)sid=null;else if(!follow)startView();cv.focus({preventScroll:true});
 toast('Experimental 3D view. Drag to look around and fly with W A S D; Esc goes back to the map.');}
function close(){SV.v3d=false;follow=null;keys.clear();drag=null;if(root)root.hidden=true;$('sv').classList.remove('v3d');const c=$('sv-canvas');if(c)c.focus({preventScroll:true});}
window.SV3D={open,close,frame,goto:(x,y,z,tx,ty,tz)=>{follow=null;cam.x=x;cam.y=y;cam.z=z;lookAt(tx,ty,tz);},state:()=>({cam:{...cam},keys:[...keys],follow:follow?follow.call:null})};
})();
