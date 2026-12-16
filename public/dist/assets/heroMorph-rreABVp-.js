import{B as ne,a as P,S as re,N as ie,P as se,b as le,W as ue,c as ce}from"./three.module-5-N_iDYG.js";const he={high:62e3,low:22e3};async function $(r){const a=new Image;a.decoding="async",a.src=r,await a.decode();const t=document.createElement("canvas");t.width=a.naturalWidth,t.height=a.naturalHeight;const f=t.getContext("2d",{willReadFrequently:!0});return f.drawImage(a,0,0),f.getImageData(0,0,t.width,t.height)}function fe(r){let a=r>>>0;return()=>{a=a+1831565813>>>0;let t=a;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function I(r,a){const t=Math.sin(r*127.1+a*311.7)*43758.5453;return t-Math.floor(t)}function _(r,a){const t=Math.floor(r),f=Math.floor(a),v=r-t,g=a-f,m=v*v*(3-2*v),y=g*g*(3-2*g),p=I(t,f),l=I(t+1,f),i=I(t,f+1),x=I(t+1,f+1);return p+(l-p)*m+(i-p)*y+(p-l-i+x)*m*y}const ve=(r,a)=>_(r,a)*.6+_(r*2.3,a*2.3)*.3+_(r*5.1,a*5.1)*.1;function ee(r,a,t,f){const{width:v,height:g,data:m}=r,y=[];for(let p=0;p<g;p+=a)for(let l=0;l<v;l+=a){const i=l+t()*a,x=p+t()*a,M=Math.min(v-1,i|0),u=(Math.min(g-1,x|0)*v+M)*4;if(m[u+3]<140)continue;const C=x/g,D=f?1-C:C,S=Math.min(1,Math.max(0,D*.62+ve(i/v*7,C*7)*.5-.06));y.push({x:i,y:x,r:m[u]/255,g:m[u+1]/255,b:m[u+2]/255,d:S})}return y}function te(r){let a=0;for(let t=3;t<r.data.length;t+=4)r.data[t]>=140&&a++;return a}const me=`
uniform float uP1;      // dissolve 0..1
uniform float uP2;      // rebuild 0..1
uniform float uSwirl;   // vortex angle (radians)
uniform float uTime;
uniform float uFigH;    // figure height in px
uniform float uSize;    // assembled point size in device px
uniform float uGrow;    // how much bigger points get in the cloud
uniform float uD;       // camera distance in px
uniform vec2 uCenter;   // figure centre in px, origin at screen centre, y up
uniform vec2 uPointer;
uniform vec2 uMouse;    // pointer in px, same space as uCenter
uniform vec2 uTrail;    // the same, following later: the hole closes slowly behind the pointer
uniform float uForce;   // 0..1, how strongly it pushes
attribute vec3 aA;      // look A: x, y (figure units)
attribute vec3 aB;      // look B: x, y
attribute vec3 cA;      // look A colour
attribute vec3 cB;      // look B colour
attribute vec3 aC;      // place in the vortex (figure units)
attribute vec4 aR;      // rand, rand, dissolve delay, rebuild delay
varying vec3 vC;
varying float vA;
varying float vS;
varying float vG;

float ease(float t) { return t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.; }
vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }

// push away from a point on screen: outwards, a little random, and towards the viewer
vec3 spread(vec3 w, vec2 m, float R) {
  vec2 d = w.xy * uD / max(uD - w.z, 1.) - m;
  float l = length(d), f = exp(-l * l / (R * R));
  float a = aR.x * 6.2832 + aR.y * 9.;
  vec2 dir = normalize(d / max(l, 1.) + .9 * vec2(cos(a), sin(a)) + .001);
  return vec3(dir * (.35 + 1.3 * aR.y * aR.y), .9 * (aR.x - .3)) * f * R;
}

void main() {
  float e1 = ease(clamp((uP1 - aR.z * .6) / .4, 0., 1.));
  float e2 = ease(clamp((uP2 - aR.w * .6) / .4, 0., 1.));
  float s = e1 * (1. - e2);

  vec3 cloud = rotY(aC, uSwirl + (aR.x - .5) * .5 * s);
  cloud += .03 * vec3(sin(uTime * .7 + aR.x * 40.), sin(uTime * .55 + aR.y * 40.), cos(uTime * .6 + aR.x * 25.));

  vec3 p = mix(vec3(aA.xy, 0.), cloud, e1);
  p.y += .07 * sin(e1 * 3.14159) * (aR.y - .15);
  p = mix(p, vec3(aB.xy, 0.), e2);
  p.x += .05 * sin(e2 * 3.14159) * (aR.x - .5);

  p = rotY(p, uPointer.x * .2 * s);
  p.y += uPointer.y * .025 * s;

  vec3 w = vec3(uCenter + p.xy * uFigH, p.z * uFigH);
  float R = uFigH * .2, push = uForce * (.25 + .75 * s);
  w += (spread(w, uMouse, R) + .7 * spread(w, uTrail, R * .8)) * push;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(w, 1.);
  float persp = min(uD / max(uD - w.z, 1.), 1.6);
  gl_PointSize = clamp(uSize * mix(1., .8 + aR.y * uGrow, s) * persp, 1., 72.);

  vC = mix(cA, cB, smoothstep(0., .55, e2));
  vS = s;
  vG = step(.95, aR.x) * s;
  vA = mix(1., .55 + .45 * aR.y, s) * mix(.25, 1., smoothstep(-.45, .2, p.z));
}
`,pe=`
varying vec3 vC;
varying float vA;
varying float vS;
varying float vG;
void main() {
  vec2 c = gl_PointCoord * 2. - 1.;
  float r2 = dot(c, c);
  if (r2 > 1.) discard;
  // shade each point like a small sphere lit from the upper left; flat while assembled
  float lam = clamp(dot(vec3(c.x, -c.y, sqrt(1. - r2)), vec3(-.45, .55, .7)), 0., 1.);
  float shade = mix(1., .28 + .95 * lam, clamp(vS * 1.3, 0., 1.));
  vec3 col = vC * shade + vG * .75;
  float edge = mix(smoothstep(1., .62, r2), smoothstep(1., .82, r2), clamp(vS * 2., 0., 1.));
  gl_FragColor = vec4(col, vA * edge);
}
`;async function ge({canvas:r,frame:a,srcA:t,srcB:f,quality:v,onLost:g}){const[m,y]=await Promise.all([$(t),$(f)]),p=m.width,l=m.height,i=fe(7),x=Math.max(.85,Math.sqrt(Math.max(te(m),te(y))/he[v])),M=ee(m,x,i,!0),d=ee(y,x,i,!1),u=Math.max(M.length,d.length);for(;M.length<u;)M.push(M[i()*M.length|0]);for(;d.length<u;)d.push(d[i()*d.length|0]);for(let e=u-1;e>0;e--){const o=i()*(e+1)|0;[d[e],d[o]]=[d[o],d[e]]}const C=new Float32Array(u*3),D=new Float32Array(u*3),S=new Float32Array(u*3),j=new Float32Array(u*4),L=new Float32Array(u*3),Y=new Float32Array(u*3);for(let e=0;e<u;e++){const o=M[e],s=d[e];C.set([(o.x-p/2)/l,(l/2-o.y)/l,0],e*3),L.set([o.r,o.g,o.b],e*3),D.set([(s.x-p/2)/l,(l/2-s.y)/l,0],e*3),Y.set([s.r,s.g,s.b],e*3);const H=(l/2-o.y)/l;if(i()<.9){const A=H*1.08+(i()-.5)*.08,R=(i()<.5?0:Math.PI)+A*7.5+(i()-.5)*.7,Z=.2+.1*Math.pow(i(),.7)+.05*Math.sin(A*9);S.set([Math.cos(R)*Z,A,Math.sin(R)*Z],e*3)}else{const A=i()*Math.PI*2,R=.28+.4*Math.pow(i(),1.6);S.set([Math.cos(A)*R*1.1+.08,H*1.15+(i()-.5)*.4,Math.sin(A)*R*.8],e*3)}j.set([i(),i(),o.d,s.d],e*4)}const w=new ne;w.setAttribute("position",new P(new Float32Array(u*3),3)),w.setAttribute("aA",new P(C,3)),w.setAttribute("aB",new P(D,3)),w.setAttribute("aC",new P(S,3)),w.setAttribute("aR",new P(j,4)),w.setAttribute("cA",new P(L,3)),w.setAttribute("cB",new P(Y,3));const h={uP1:{value:0},uP2:{value:0},uSwirl:{value:0},uTime:{value:0},uFigH:{value:1},uSize:{value:2},uGrow:{value:v==="high"?1.5:1.3},uD:{value:1e3},uCenter:{value:[0,0]},uPointer:{value:[0,0]},uMouse:{value:[0,0]},uTrail:{value:[0,0]},uForce:{value:0}},N=new re({uniforms:h,vertexShader:me,fragmentShader:pe,transparent:!0,depthTest:!1,depthWrite:!1,blending:ie}),O=new se(w,N);O.frustumCulled=!1;const W=new le;W.add(O);const F=new ue({canvas:r,antialias:!1,alpha:!0,powerPreference:"high-performance"});F.setClearColor(0,0);const V=Math.min(window.devicePixelRatio||1,v==="high"?1.5:1.25);F.setPixelRatio(V);const b=new ce(30,1,1,1e4);let B=!0,z=!1,T=0,G=0;const c={x:0,y:0,tx:0,ty:0},n={x:0,y:0,lx:0,ly:0,force:0,over:!1};let k=1,q=1,J=0;const ae=performance.now(),E=(e,o,s)=>Math.min(1,Math.max(0,(e-o)/(s-o))),oe=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;function K(){const e=r.getBoundingClientRect(),o=a.getBoundingClientRect();if(!e.width||!e.height)return;k=e.width,q=e.height,F.setSize(e.width,e.height,!1),b.aspect=e.width/e.height;const s=e.height/2/Math.tan(b.fov*Math.PI/360);b.position.set(0,0,s),b.near=1,b.far=s*6,b.updateProjectionMatrix(),h.uD.value=s,h.uFigH.value=o.height,h.uCenter.value=[o.left+o.width/2-e.left-e.width/2,e.top+e.height/2-(o.top+o.height/2)],h.uSize.value=Math.max(1.6,x*(o.height/l)*2.3*V),B=!0}function Q(){h.uP1.value=E(G,.08,.46),h.uP2.value=E(G,.5,.88),h.uSwirl.value=oe(E(G,.06,.9))*2.4}function U(e=performance.now()){if(T=0,!z)return;const o=Math.min(.05,Math.max(0,(e-J)/1e3));J=e;const s=1-Math.exp(-o*14),H=1-Math.exp(-o*3.2);n.x+=(c.tx*k/2-n.x)*s,n.y+=(-c.ty*q/2-n.y)*s,n.lx+=(n.x-n.lx)*H,n.ly+=(n.y-n.ly)*H,n.force+=((n.over?1:0)-n.force)*(1-Math.exp(-o*4)),c.x+=(c.tx-c.x)*.06,c.y+=(c.ty-c.y)*.06;const A=h.uP1.value>0&&h.uP2.value<1,R=Math.abs(c.tx-c.x)+Math.abs(c.ty-c.y)>.001;(B||A||R)&&(h.uTime.value=(performance.now()-ae)/1e3,h.uPointer.value=[c.x,c.y],h.uMouse.value=[n.x,n.y],h.uTrail.value=[n.lx,n.ly],h.uForce.value=n.force,F.render(W,b),B=!1),T=requestAnimationFrame(U)}const X=e=>{e.preventDefault(),z=!1,g?.()};return r.addEventListener("webglcontextlost",X),K(),Q(),F.render(W,b),{setProgress(e){e!==G&&(G=e,Q(),B=!0)},setPointer(e,o,s=!0){s&&!n.over&&n.force<.05&&(n.x=n.lx=e*k/2,n.y=n.ly=-o*q/2),c.tx=e,c.ty=o,n.over=s},resize:K,setRunning(e){e!==z&&(z=e,e&&!T&&(B=!0,T=requestAnimationFrame(U)))},dispose(){z=!1,cancelAnimationFrame(T),r.removeEventListener("webglcontextlost",X),w.dispose(),N.dispose(),F.dispose()}}}export{ge as createHeroMorph};
