import{B as ee,a as A,S as te,N as ae,P as ne,b as oe,W as ie,c as re}from"./three.module-Bf5B6VFf.js";const se={high:62e3,low:22e3};async function Q(o){const a=new Image;a.decoding="async",a.src=o,await a.decode();const t=document.createElement("canvas");t.width=a.naturalWidth,t.height=a.naturalHeight;const u=t.getContext("2d",{willReadFrequently:!0});return u.drawImage(a,0,0),u.getImageData(0,0,t.width,t.height)}function le(o){let a=o>>>0;return()=>{a=a+1831565813>>>0;let t=a;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function H(o,a){const t=Math.sin(o*127.1+a*311.7)*43758.5453;return t-Math.floor(t)}function k(o,a){const t=Math.floor(o),u=Math.floor(a),c=o-t,p=a-u,h=c*c*(3-2*c),x=p*p*(3-2*p),v=H(t,u),r=H(t+1,u),i=H(t,u+1),d=H(t+1,u+1);return v+(r-v)*h+(i-v)*x+(v-r-i+d)*h*x}const ue=(o,a)=>k(o,a)*.6+k(o*2.3,a*2.3)*.3+k(o*5.1,a*5.1)*.1;function U(o,a,t,u){const{width:c,height:p,data:h}=o,x=[];for(let v=0;v<p;v+=a)for(let r=0;r<c;r+=a){const i=r+t()*a,d=v+t()*a,y=Math.min(c-1,i|0),s=(Math.min(p-1,d|0)*c+y)*4;if(h[s+3]<140)continue;const b=d/p,T=u?1-b:b,C=Math.min(1,Math.max(0,T*.62+ue(i/c*7,b*7)*.5-.06));x.push({x:i,y:d,r:h[s]/255,g:h[s+1]/255,b:h[s+2]/255,d:C})}return x}function X(o){let a=0;for(let t=3;t<o.data.length;t+=4)o.data[t]>=140&&a++;return a}const ce=`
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
  gl_Position = projectionMatrix * modelViewMatrix * vec4(w, 1.);
  float persp = min(uD / max(uD - w.z, 1.), 1.6);
  gl_PointSize = clamp(uSize * mix(1., .8 + aR.y * uGrow, s) * persp, 1., 72.);

  vC = mix(cA, cB, smoothstep(0., .55, e2));
  vS = s;
  vG = step(.95, aR.x) * s;
  vA = mix(1., .55 + .45 * aR.y, s) * mix(.25, 1., smoothstep(-.45, .2, p.z));
}
`,he=`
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
`;async function me({canvas:o,frame:a,srcA:t,srcB:u,quality:c,onLost:p}){const[h,x]=await Promise.all([Q(t),Q(u)]),v=h.width,r=h.height,i=le(7),d=Math.max(.85,Math.sqrt(Math.max(X(h),X(x))/se[c])),y=U(h,d,i,!0),g=U(x,d,i,!1),s=Math.max(y.length,g.length);for(;y.length<s;)y.push(y[i()*y.length|0]);for(;g.length<s;)g.push(g[i()*g.length|0]);for(let e=s-1;e>0;e--){const n=i()*(e+1)|0;[g[e],g[n]]=[g[n],g[e]]}const b=new Float32Array(s*3),T=new Float32Array(s*3),C=new Float32Array(s*3),W=new Float32Array(s*4),q=new Float32Array(s*3),E=new Float32Array(s*3);for(let e=0;e<s;e++){const n=y[e],m=g[e];b.set([(n.x-v/2)/r,(r/2-n.y)/r,0],e*3),q.set([n.r,n.g,n.b],e*3),T.set([(m.x-v/2)/r,(r/2-m.y)/r,0],e*3),E.set([m.r,m.g,m.b],e*3);const J=(r/2-n.y)/r;if(i()<.9){const R=J*1.08+(i()-.5)*.08,G=(i()<.5?0:Math.PI)+R*7.5+(i()-.5)*.7,K=.2+.1*Math.pow(i(),.7)+.05*Math.sin(R*9);C.set([Math.cos(G)*K,R,Math.sin(G)*K],e*3)}else{const R=i()*Math.PI*2,G=.28+.4*Math.pow(i(),1.6);C.set([Math.cos(R)*G*1.1+.08,J*1.15+(i()-.5)*.4,Math.sin(R)*G*.8],e*3)}W.set([i(),i(),n.d,m.d],e*4)}const w=new ee;w.setAttribute("position",new A(new Float32Array(s*3),3)),w.setAttribute("aA",new A(b,3)),w.setAttribute("aB",new A(T,3)),w.setAttribute("aC",new A(C,3)),w.setAttribute("aR",new A(W,4)),w.setAttribute("cA",new A(q,3)),w.setAttribute("cB",new A(E,3));const f={uP1:{value:0},uP2:{value:0},uSwirl:{value:0},uTime:{value:0},uFigH:{value:1},uSize:{value:2},uGrow:{value:c==="high"?1.5:1.3},uD:{value:1e3},uCenter:{value:[0,0]},uPointer:{value:[0,0]}},_=new te({uniforms:f,vertexShader:ce,fragmentShader:he,transparent:!0,depthTest:!1,depthWrite:!1,blending:ae}),j=new ne(w,_);j.frustumCulled=!1;const D=new oe;D.add(j);const P=new ie({canvas:o,antialias:!1,alpha:!0,powerPreference:"high-performance"});P.setClearColor(0,0);const L=Math.min(window.devicePixelRatio||1,c==="high"?1.5:1.25);P.setPixelRatio(L);const M=new re(30,1,1,1e4);let S=!0,B=!1,F=0,z=0;const l={x:0,y:0,tx:0,ty:0},Z=performance.now(),I=(e,n,m)=>Math.min(1,Math.max(0,(e-n)/(m-n))),$=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;function Y(){const e=o.getBoundingClientRect(),n=a.getBoundingClientRect();if(!e.width||!e.height)return;P.setSize(e.width,e.height,!1),M.aspect=e.width/e.height;const m=e.height/2/Math.tan(M.fov*Math.PI/360);M.position.set(0,0,m),M.near=1,M.far=m*6,M.updateProjectionMatrix(),f.uD.value=m,f.uFigH.value=n.height,f.uCenter.value=[n.left+n.width/2-e.left-e.width/2,e.top+e.height/2-(n.top+n.height/2)],f.uSize.value=Math.max(1.6,d*(n.height/r)*2.3*L),S=!0}function N(){f.uP1.value=I(z,.08,.46),f.uP2.value=I(z,.5,.88),f.uSwirl.value=$(I(z,.06,.9))*2.4}function O(){if(F=0,!B)return;l.x+=(l.tx-l.x)*.06,l.y+=(l.ty-l.y)*.06;const e=f.uP1.value>0&&f.uP2.value<1,n=Math.abs(l.tx-l.x)+Math.abs(l.ty-l.y)>.001;(S||e||n)&&(f.uTime.value=(performance.now()-Z)/1e3,f.uPointer.value=[l.x,l.y],P.render(D,M),S=!1),F=requestAnimationFrame(O)}const V=e=>{e.preventDefault(),B=!1,p?.()};return o.addEventListener("webglcontextlost",V),Y(),N(),P.render(D,M),{setProgress(e){e!==z&&(z=e,N(),S=!0)},setPointer(e,n){l.tx=e,l.ty=n},resize:Y,setRunning(e){e!==B&&(B=e,e&&!F&&(S=!0,F=requestAnimationFrame(O)))},dispose(){B=!1,cancelAnimationFrame(F),o.removeEventListener("webglcontextlost",V),w.dispose(),_.dispose(),P.dispose()}}}export{me as createHeroMorph};
