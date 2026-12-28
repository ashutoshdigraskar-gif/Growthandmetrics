import{B as T,E as W,H,I,b as L,e as j,j as G,m as v,o as D,p as q,r as B,t as E,u as w,y as M,z as O}from"./shared-KAJCUO6M.js";import"./shared-FQ7JNNRG.js";var _={value:0},C=(c,o,i={})=>new M({vertexShader:c,fragmentShader:o,uniforms:{time:_,...i},transparent:!0,side:L,depthWrite:!1}),R="float beat = sin(time * 1.5);",Z=`
  uniform float time; varying vec3 n; varying vec3 eye; varying vec2 u;
  void main() {
    ${R} u = uv;
    vec3 p = position;
    float rim = smoothstep(0.35, 1.0, uv.y);
    p.xz *= 1.0 + rim * (0.07 * beat);
    p.y += rim * 0.06 * beat + rim * rim * 0.05 * cos(uv.x * 6.2832 * 16.0);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    n = normalize(normalMatrix * normal); eye = normalize(-view.xyz);
    gl_Position = projectionMatrix * view;
  }`,ee=`
  uniform float time; varying vec3 n; varying vec3 eye; varying vec2 u;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
  void main() {
    float edge = 1.0 - abs(dot(normalize(n), normalize(eye)));
    float rib = pow(abs(cos(u.x * 3.14159 * 32.0)), 14.0) * smoothstep(0.08, 0.3, u.y);
    vec2 g = vec2(u.x * 96.0, u.y * 26.0); vec2 id = floor(g);
    float spot = smoothstep(0.36, 0.2, length(fract(g) - 0.5 + (hash(id) - 0.5) * 0.4)) * step(0.72, hash(id + 3.0)) * smoothstep(0.1, 0.4, u.y);
    vec3 color = mix(vec3(0.34, 0.37, 0.36), vec3(0.80, 0.96, 0.36), pow(1.0 - edge, 1.4) * 0.75 + u.y * 0.15);
    color = mix(color, vec3(0.97, 0.98, 0.95), pow(edge, 3.0) * 0.8);
    color = mix(color, vec3(0.05, 0.06, 0.06), rib * 0.55 + spot * 0.8);
    float light = max(dot(normalize(n), normalize(vec3(-0.4, 0.9, 0.5))), 0.0);
    gl_FragColor = vec4(color + pow(light, 14.0) * 0.35, 0.80 + edge * 0.2);
  }`,$=`
  uniform float time; uniform float seed; uniform float sway; uniform float frill; varying vec2 u; varying float fold;
  void main() {
    ${R} u = uv; float k = 1.0 - uv.y;
    vec3 p = position;
    fold = sin(k * 34.0 + seed * 9.0 - time * 1.4) * frill;
    p.x *= 1.0 - k * 0.72;
    p.z += fold * uv.x * 0.16; p.x += fold * (uv.x - 0.5) * 0.10;
    p.x += sin(k * 5.0 - time * 1.25 + seed) * k * sway;
    p.z += cos(k * 4.2 - time * 1.05 + seed * 1.7) * k * sway;
    p.y += beat * 0.05 * (1.0 - k);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,N=`
  uniform float seed; uniform float frill; varying vec2 u; varying float fold;
  void main() {
    vec3 thin = mix(vec3(0.05, 0.06, 0.06), vec3(0.45, 0.48, 0.47), fract(seed * 3.7));
    vec3 lace = mix(vec3(0.97, 0.98, 0.95), vec3(0.72, 0.90, 0.28), 0.5 + 0.5 * fold);
    gl_FragColor = vec4(mix(thin, lace, frill), mix(0.75, 0.9, frill) * smoothstep(0.0, 0.25, u.y));
  }`,te=`
  uniform float time; varying vec2 u;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
  float cloud(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; } return v; }
  void main() {
    vec2 p = u * vec2(3.4, 2.2);
    float a = cloud(p + vec2(time * 0.012, 0.0)), b = cloud(p * 1.7 + a * 1.6 - vec2(time * 0.018, 0.0));
    float puff = smoothstep(0.32, 0.72, a * 0.55 + b * 0.55);
    vec3 color = mix(vec3(0.70, 0.74, 0.76), vec3(0.97, 0.98, 0.97), puff);
    color = mix(color, vec3(0.92, 0.94, 0.92), smoothstep(0.45, 0.75, b) * 0.35);
    vec2 g = u * vec2(26.0, 14.0); vec2 id = floor(g);
    float star = step(0.93, hash(id)) * smoothstep(0.16, 0.0, length(fract(g) - 0.5));
    color += star * (0.5 + 0.5 * sin(time * 1.5 + hash(id + 4.0) * 40.0)) * 0.4;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }`,oe="varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",ae=`
  uniform float shift; varying vec2 u;
  void main() {
    u = uv; vec3 p = position; p.x += shift;
    float bend = p.x * p.x;
    p.z += bend * 0.055; p.y *= 1.0 + bend * 0.004; p.y -= max(p.x, 0.0) * bend * 0.0012;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,ie="uniform sampler2D map; varying vec2 u; void main() { gl_FragColor = vec4(vec3(0.02), texture2D(map, u).a); }";function ne(c){let o=document.createElement("canvas"),i=o.getContext("2d"),l='400 420px Anton, "Arial Narrow", sans-serif';i.font=l,o.width=Math.min(4096,Math.ceil(i.measureText(c).width)+40),o.height=512,i.font=l,i.textBaseline="middle",i.fillText(c,20,268,o.width-40);let p=new D(o);p.anisotropy=8;let y=o.width/o.height*2.75,h=new v(new w(y,2.75,80,1),new M({uniforms:{map:{value:p},shift:{value:0}},vertexShader:ae,fragmentShader:ie,transparent:!0,depthWrite:!1}));return h.position.z=-2.2,h.frustumCulled=!1,{mesh:h,width:y}}var u=(c,o,i)=>{let l=Math.min(1,Math.max(0,(i-c)/(o-c)));return l*l*(3-2*l)};async function ce(c){await document.fonts.load("100px Anton");let o=c.closest("[data-words]"),i=o.dataset.words.split("|").map(ne),l=5.2,p=0;for(let e of i)e.at=p+e.width/2,p+=e.width+l;let y=p-l-i[0].width/2,h=[...o.querySelectorAll(".drift-text")],J=o.querySelector(".caption"),F=[...o.querySelectorAll(".ticks i")],f=H(17),d=new G,b=[],g=!0,k=1,a=0,K=()=>{let e=o.getBoundingClientRect();return Math.min(1,Math.max(0,-e.top/Math.max(1,e.height-innerHeight)))},{scene:x,begin:Q}=I(c,{fov:30,startAt:2,layout(e,{width:t,height:n}){g=t>680,e.position.set(0,0,10),k=t/n*2.68,b.forEach(s=>{s.mesh.position.x=(s.x*2-1)*k})},frame(e,t){_.value=e,a+=(K()-a)*.12;let n=Math.min(1,a/.6);for(let r of i)r.mesh.material.uniforms.shift.value=r.at-i[0].width/2-n*(y+1)+(1-Math.min(1,a*14))*.4+u(.58,.68,a)*-14;let s=u(.64,.74,a)-u(.82,.92,a),m=u(.82,.92,a),A=u(.62,.74,a),X=(g?.82:.62)+A*(g?.42:.12);d.scale.setScalar(X),d.position.set((s-m)*k*(g?.4:.12)+Math.sin(e*.35)*.1+t.x*.25,(g?1.15:1.25)+A*.25-Math.sin(e*1.5-.6)*.08-t.y*.12,0),d.rotation.set(.14,e*.05+a*4,(m-s)*.16+Math.sin(e*.4)*.05);for(let r of b)r.mesh.position.y=((r.y+e*r.speed+a*.7)%1+1)%1*6.4-3.2,r.mesh.rotation.set(r.spin+e*.4,r.spin+e*.3,0);J?.style.setProperty("opacity",1-u(.56,.64,a)),h[0]?.classList.toggle("on",a>.69&&a<.84),h[1]?.classList.toggle("on",a>.88),F.forEach((r,Y)=>r.classList.toggle("on",Math.round(a*(F.length-1))===Y))}}),z=new v(new w(60,30),new M({uniforms:{time:_},vertexShader:oe,fragmentShader:te,depthWrite:!1}));z.position.z=-14,z.renderOrder=-2,x.add(z);for(let e of i)e.mesh.renderOrder=-1,x.add(e.mesh);x.add(new T("#ffffff","#d5d8d6",2),d);let P=new W("#fff",2);P.position.set(-3,5,4),x.add(P);for(let e=0;e<26;e++){let t=e/26*Math.PI*2,n=2.5+f()*1.5,s=new B(.012,.018,n,5,48,!0);s.translate(0,-n/2,0);let m=new v(s,C($,N,{seed:{value:e*1.31},sway:{value:.2+f()*.16},frill:{value:0}}));m.position.set(Math.cos(t)*1.02,.02,Math.sin(t)*1.02),d.add(m)}for(let e=0;e<7;e++){let t=e/7*Math.PI*2,n=2.5+f()*.9,s=new w(.34,n,8,90);s.translate(0,-n/2,0);let m=new v(s,C($,N,{seed:{value:e*2.1},sway:{value:.22},frill:{value:1}}));m.position.set(Math.cos(t)*.24,.35,Math.sin(t)*.24),m.rotation.y=t,d.add(m)}let S=[];for(let e=0;e<=40;e++){let t=e/40*1.78;S.push(new j(Math.sin(Math.min(t,1.72))*1.16*(t>1.5?1-(t-1.5)*.28:1),Math.cos(t)*1.02))}S[0].x=1e-4;let V=new v(new E(S,256),C(Z,ee));V.renderOrder=2,d.add(V);let U=new O({color:"#0a0a0a",roughness:.5});for(let e=0;e<22;e++){let t=.03+f()*.07,n=new v(new q(t,t,t),U);n.position.z=f()*1.5-1,x.add(n),b.push({mesh:n,x:f(),y:f(),speed:.008+f()*.015,spin:f()*6})}Q()}export{ce as jelly};
