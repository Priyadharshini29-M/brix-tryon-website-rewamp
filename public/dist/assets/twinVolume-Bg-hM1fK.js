import{W as dt,o as vt,p as xt,L as wt,k as gt,d as yt,a as ct,S as Mt,M as bt,s as Ft,B as zt,t as Lt,V as mt,G as Et,b as At,c as It}from"./three.module-5-N_iDYG.js";const Pt={high:[200,298],low:[120,179]},Wt=[.255,.365,.47],Y=.52,Tt=(e,o)=>e[o*4+3]>110;function Z(e,o){const n=[],{width:r,data:d}=e;let m=-1;for(let i=0;i<r;i++){const l=Tt(d,o*r+i);l&&m<0&&(m=i),!l&&m>=0&&(i-m>1&&n.push([m,i-1]),m=-1)}return m>=0&&n.push([m,r-1]),n}function Ct(e){let o=e.height,n=0;for(let r=0;r<e.height;r++)Z(e,r).length&&(o=Math.min(o,r),n=Math.max(n,r));return{top:o,bot:n}}function Nt(e,o,n,r){const d=e.width,m=(o-n)/Math.max(1,r-n),i=[];for(const[l,f]of Z(e,o)){const c=f-l+1;if(m>.17&&m<.56&&c>d*.3){const a=Math.round(c*.15);i.push([l,l+a-1],[l+a,f-a],[f-a+1,f])}else i.push([l,f])}return i}function Rt(e){const{width:o,height:n}=e,r=new Float32Array(o*n),{top:d,bot:m}=Ct(e);for(let f=0;f<n;f++)for(const[c,a]of Nt(e,f,d,m)){const h=(a-c+1)/2,x=(c+a+1)/2,u=Math.min(h*(h>o*.06?.6:.85),n*.045);for(let p=c;p<=a;p++){const N=(p+.5-x)/h;r[f*o+p]=u*Math.sqrt(Math.max(0,1-N*N))/n}}const i=new Float32Array(o*n),l=2;for(let f=0;f<2;f++){for(let c=0;c<n;c++)for(let a=0;a<o;a++){let h=0,x=0;for(let u=-l;u<=l;u++){const p=a+u;p>=0&&p<o&&(h+=r[c*o+p],x++)}i[c*o+a]=h/x}for(let c=0;c<n;c++)for(let a=0;a<o;a++){let h=0,x=0;for(let u=-l;u<=l;u++){const p=c+u;p>=0&&p<n&&(h+=i[p*o+a],x++)}r[c*o+a]=h/x}}return{z:r,top:d,bot:m}}async function St(e){const o=new Image;return o.decoding="async",o.src=e,await o.decode(),o}function ut(e,o,n){const r=document.createElement("canvas");r.width=o,r.height=n;const d=r.getContext("2d",{willReadFrequently:!0});return d.imageSmoothingQuality="high",d.drawImage(e,0,0,o,n),d.getImageData(0,0,o,n)}const Ut=`
uniform float uMix;
uniform float uFrom;
attribute float z0; attribute float z1; attribute float z2;
varying vec2 vUv;
varying vec3 vView;
uniform float uForm;

float Z(float i) { return i < .5 ? z0 : i < 1.5 ? z1 : z2; }
float sweep(float y) { float m = clamp((uMix * 1.4 - y * .4) / .6, 0., 1.); return m * m * (3. - 2. * m); }

void main() {
  vUv = uv;
  float yN = 1. - uv.y;
  float m = sweep(yN);
  float z = mix(Z(uFrom), Z(uFrom + 1.), m);
  // the scan inflates the body as it passes
  z *= smoothstep(0., .08, uForm * 1.12 - .04 - yN) * .85 + .15;
  vec4 mv = modelViewMatrix * vec4(position.xy, z, 1.);
  vView = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`,kt=`
uniform sampler2D t0; uniform sampler2D t1; uniform sampler2D t2;
uniform float uMix;
uniform float uFrom;
uniform float uForm;
uniform float uTime;
varying vec2 vUv;
varying vec3 vView;

vec4 T(float i) { return i < .5 ? texture2D(t0, vUv) : i < 1.5 ? texture2D(t1, vUv) : texture2D(t2, vUv); }
float sweep(float y) { float m = clamp((uMix * 1.4 - y * .4) / .6, 0., 1.); return m * m * (3. - 2. * m); }

void main() {
  float yN = 1. - vUv.y;
  float m = sweep(yN);
  vec4 a = T(uFrom), b = T(uFrom + 1.);
  vec4 c = mix(a, b, m);
  float alpha = smoothstep(.3, .7, c.a);
  if (alpha < .01) discard;
  vec3 col = c.rgb / max(c.a, .001);

  // soft studio light from the surface normal, kept gentle so the photo stays true
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  float key = max(dot(n, normalize(vec3(.5, .3, .8))), 0.);
  float rim = pow(1. - max(n.z, 0.), 3.);
  col *= .86 + .22 * key;
  col += rim * .05;

  // outfit change: a thin light seam rides down the body
  float seamY = (uMix * 1.4 - .3) / .4;
  float seam = exp(-pow((yN - seamY) / .006, 2.)) * step(.001, uMix) * step(uMix, .999);
  col = mix(col, vec3(1.), seam * .7);

  // scan: above the line the photo, below it a faint mesh of the body
  float line = uForm * 1.12 - .04;
  float built = smoothstep(0., .015, line - yN);
  // body below the line: a fine dot lattice and a glowing outline, not yet the photo
  vec2 g = fract(vUv * vec2(90., 134.)) - .5;
  float dots = smoothstep(.22, .1, length(g));
  float edge = clamp(fwidth(c.a) * 3., 0., 1.);
  float band = exp(-pow((yN - line) / .01, 2.)) * step(uForm, .999);
  col = mix(vec3(1.), col, built) + band * .8;
  float a2 = mix(alpha * (dots * .28 + .03) + edge * .7, alpha, built);
  gl_FragColor = vec4(col, clamp(a2 + band * alpha, 0., 1.));
}
`;async function Gt({canvas:e,frame:o,looks:n,quality:r,onLabels:d,onLost:m}){const i=n.slice(0,3);for(;i.length<3;)i.push(i[i.length-1]);const l=await Promise.all(i.map(St)),f=l[0].naturalWidth||848,c=l[0].naturalHeight||1264,[a,h]=Pt[r],x=l.map(t=>Rt(ut(t,a,h))),u=new dt({canvas:e,antialias:!0,alpha:!0,powerPreference:"high-performance"});u.setClearColor(0,0);const p=Math.min(window.devicePixelRatio||1,2);u.setPixelRatio(p);const N=new vt,I=await Promise.all(i.map(t=>N.loadAsync(t)));I.forEach(t=>{t.colorSpace=xt,t.minFilter=wt,t.magFilter=gt,t.anisotropy=u.capabilities.getMaxAnisotropy(),t.premultiplyAlpha=!0,t.needsUpdate=!0});const O=f/c,B=new yt(O,1,a-1,h-1);x.forEach((t,s)=>{B.setAttribute("z"+s,new ct(t.z,1))});const P={uForm:{value:0},uMix:{value:0},uFrom:{value:0},uTime:{value:0},t0:{value:I[0]},t1:{value:I[1]},t2:{value:I[2]}},R=new Mt({uniforms:P,vertexShader:Ut,fragmentShader:kt,transparent:!0,depthWrite:!0,depthTest:!0});R.extensions={...R.extensions,derivatives:!0};const Q=new bt(B,R);Q.frustumCulled=!1;const S=x[0],ft=ut(l[0],a,h),H=new Ft({color:16777215,transparent:!0,opacity:0,depthWrite:!1}),U=Wt.map(t=>{const s=Math.round(S.top+(S.bot-S.top)*t),b=Z(ft,s),F=a/2,[E,w]=b.reduce((v,A)=>Math.abs((A[0]+A[1])/2-F)<Math.abs((v[0]+v[1])/2-F)?A:v,b[0]||[F-20,F+20]),C=(E+w+1)/2;let z=0;for(let v=E;v<=w;v++)z=Math.max(z,S.z[s*a+v]);const j=(w-E+1)/2*1.1/h,pt=Math.max(z*1.25,j*.45),at=(C/a-.5)*O,rt=.5-(s+.5)/h,it=new Float32Array(291);for(let v=0;v<97;v++){const A=v/96*Math.PI*2;it.set([at+j*Math.cos(A),rt,z*.35+pt*Math.sin(A)],v*3)}const st=new zt;st.setAttribute("position",new ct(it,3));const lt=new Lt(st,H);return lt.frustumCulled=!1,{line:lt,anchor:new mt(at+j,rt,z*.35)}}),y=new Et;y.add(Q,...U.map(t=>t.line));const q=new At;q.add(y);const M=new It(24,1,1,1e4),g={form:0,measure:0,look:0,turn:0};let W=!1,T=0,X=performance.now(),J=0,L=0,k=0,D=!1,_=0;const ht=performance.now();function K(){const t=e.getBoundingClientRect(),s=o.getBoundingClientRect();if(!t.width||!t.height)return;u.setSize(t.width,t.height,!1),M.aspect=t.width/t.height;const b=t.height/2/Math.tan(M.fov*Math.PI/360);M.position.set(0,0,b),M.far=b*6,M.updateProjectionMatrix(),y.scale.setScalar(s.height),y.position.set(s.left+s.width/2-t.left-t.width/2,t.top+t.height/2-(s.top+s.height/2),0)}const G=new mt,$=t=>Math.max(-Y,Math.min(Y,t));function tt(t){if(T=0,!W)return;const s=Math.min(.05,(t-X)/1e3);X=t,D||(L+=k*s,k*=Math.pow(.03,s),L*=Math.pow(.35,s)),L=$(L),J+=s;const b=$(Math.sin(J*.5)*.16*(1-g.turn)+Math.sin(g.turn*Math.PI*2)*Y*.9+L);y.rotation.y=b,P.uTime.value=(t-ht)/1e3,P.uForm.value=g.form;const F=Math.min(2,Math.max(0,g.look)),E=Math.min(1,Math.floor(F));if(P.uFrom.value=E,P.uMix.value=F-E,H.opacity=g.measure*.9,U.forEach((w,C)=>{w.line.visible=g.measure>.01,w.line.scale.setScalar(1),w.line.scale.x=.9+.1*Math.min(1,Math.max(0,g.measure*3-C))}),u.render(q,M),d){y.updateMatrixWorld();const w=e.clientWidth,C=e.clientHeight;d(U.map(z=>(G.copy(z.anchor).applyMatrix4(y.matrixWorld),G.project(M),{x:(G.x*.5+.5)*w,y:(-G.y*.5+.5)*C,front:!0})))}T=requestAnimationFrame(tt)}const et=t=>{D=!0,_=t.clientX,k=0,e.setPointerCapture(t.pointerId)},ot=t=>{if(!D)return;const s=(t.clientX-_)/Math.max(240,e.clientWidth*.45);_=t.clientX,L+=s,k=s/.016},V=()=>{D=!1};e.addEventListener("pointerdown",et),e.addEventListener("pointermove",ot),e.addEventListener("pointerup",V),e.addEventListener("pointercancel",V);const nt=t=>{t.preventDefault(),W=!1,m?.()};return e.addEventListener("webglcontextlost",nt),K(),{set(t){Object.assign(g,t)},resize:K,setRunning(t){t!==W&&(W=t,X=performance.now(),t&&!T&&(T=requestAnimationFrame(tt)))},dispose(){W=!1,cancelAnimationFrame(T),e.removeEventListener("pointerdown",et),e.removeEventListener("pointermove",ot),e.removeEventListener("pointerup",V),e.removeEventListener("pointercancel",V),e.removeEventListener("webglcontextlost",nt),B.dispose(),R.dispose(),H.dispose(),I.forEach(t=>t.dispose()),U.forEach(t=>t.line.geometry.dispose()),u.dispose()}}}export{Wt as RING_AT,kt as bodyFrag,Ut as bodyVert,Gt as createTwin,Rt as depthMap,St as loadImage,Nt as parts,ut as sampleImage};
