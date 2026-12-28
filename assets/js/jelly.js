import{A as D,D as G,F as P,G as V,b as h,e as y,j as g,m as r,p as x,r as w,t as M,u as b,y as z,z as k}from"./shared-OL5H25IT.js";var _={value:0},v=(l,i,a={})=>new z({vertexShader:l,fragmentShader:i,uniforms:{time:_,...a},transparent:!0,side:h,depthWrite:!1}),j="float beat = sin(time * 1.5);",I=`
  uniform float time; varying vec3 n; varying vec3 eye; varying vec2 u;
  void main() {
    ${j} u = uv;
    vec3 p = position;
    float rim = smoothstep(0.35, 1.0, uv.y);
    p.xz *= 1.0 + rim * (0.07 * beat);
    p.y += rim * 0.06 * beat + rim * rim * 0.05 * cos(uv.x * 6.2832 * 16.0);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    n = normalize(normalMatrix * normal); eye = normalize(-view.xyz);
    gl_Position = projectionMatrix * view;
  }`,$=`
  uniform float time; varying vec3 n; varying vec3 eye; varying vec2 u;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
  void main() {
    float edge = 1.0 - abs(dot(normalize(n), normalize(eye)));
    float rib = pow(abs(cos(u.x * 3.14159 * 32.0)), 14.0) * smoothstep(0.08, 0.3, u.y);
    vec2 g = vec2(u.x * 96.0, u.y * 26.0); vec2 id = floor(g);
    float spot = smoothstep(0.36, 0.2, length(fract(g) - 0.5 + (hash(id) - 0.5) * 0.4)) * step(0.72, hash(id + 3.0)) * smoothstep(0.1, 0.4, u.y);
    vec3 color = mix(vec3(0.10, 0.62, 0.30), vec3(0.72, 0.98, 0.12), pow(1.0 - edge, 1.4) * 0.75 + u.y * 0.15);
    color = mix(color, vec3(0.93, 1.0, 0.80), pow(edge, 3.0) * 0.8);
    color = mix(color, vec3(0.02, 0.27, 0.13), rib * 0.55 + spot * 0.8);
    float light = max(dot(normalize(n), normalize(vec3(-0.4, 0.9, 0.5))), 0.0);
    gl_FragColor = vec4(color + pow(light, 14.0) * 0.35, 0.80 + edge * 0.2);
  }`,F=`
  uniform float time; uniform float seed; uniform float sway; uniform float frill; varying vec2 u; varying float fold;
  void main() {
    ${j} u = uv; float k = 1.0 - uv.y;
    vec3 p = position;
    fold = sin(k * 34.0 + seed * 9.0 - time * 1.4) * frill;
    p.x *= 1.0 - k * 0.72;
    p.z += fold * uv.x * 0.16; p.x += fold * (uv.x - 0.5) * 0.10;
    p.x += sin(k * 5.0 - time * 1.25 + seed) * k * sway;
    p.z += cos(k * 4.2 - time * 1.05 + seed * 1.7) * k * sway;
    p.y += beat * 0.05 * (1.0 - k);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`,S=`
  uniform float seed; uniform float frill; varying vec2 u; varying float fold;
  void main() {
    vec3 thin = mix(vec3(0.03, 0.33, 0.17), vec3(0.20, 0.72, 0.30), fract(seed * 3.7));
    vec3 lace = mix(vec3(0.95, 1.0, 0.85), vec3(0.55, 0.86, 0.16), 0.5 + 0.5 * fold);
    gl_FragColor = vec4(mix(thin, lace, frill), mix(0.75, 0.9, frill) * smoothstep(0.0, 0.25, u.y));
  }`;function E(l){let i=P(17),a=new g,c=[],{scene:m,begin:C}=V(l,{fov:30,startAt:2,layout(e,{width:o,height:t}){let s=o>900;e.position.set(0,0,10);let n=o/t*2.68;a.userData.x=s?n*.44:n*.2,a.userData.y=s?.95:-.75,a.scale.setScalar(s?.98:.62),c.forEach(u=>{u.mesh.position.x=(u.x*2-1)*n})},frame(e,o){_.value=e,a.position.set(a.userData.x+Math.sin(e*.35)*.12+o.x*.15,a.userData.y-Math.sin(e*1.5-.6)*.09-o.y*.08,0),a.rotation.set(.16,e*.06,Math.sin(e*.4)*.07-.08);for(let t of c)t.mesh.position.y=((t.y+e*t.speed)%1+1)%1*6.4-3.2,t.mesh.rotation.set(t.spin+e*.4,t.spin+e*.3,0)}});m.add(new D("#ffffff","#bfe8c4",2),a);let d=new G("#fff",2);d.position.set(-3,5,4),m.add(d);for(let e=0;e<26;e++){let o=e/26*Math.PI*2,t=2.5+i()*1.5,s=new w(.012,.018,t,5,48,!0);s.translate(0,-t/2,0);let n=new r(s,v(F,S,{seed:{value:e*1.31},sway:{value:.2+i()*.16},frill:{value:0}}));n.position.set(Math.cos(o)*1.02,.02,Math.sin(o)*1.02),a.add(n)}for(let e=0;e<7;e++){let o=e/7*Math.PI*2,t=2.5+i()*.9,s=new b(.34,t,8,90);s.translate(0,-t/2,0);let n=new r(s,v(F,S,{seed:{value:e*2.1},sway:{value:.22},frill:{value:1}}));n.position.set(Math.cos(o)*.24,.35,Math.sin(o)*.24),n.rotation.y=o,a.add(n)}let f=[];for(let e=0;e<=40;e++){let o=e/40*1.78;f.push(new y(Math.sin(Math.min(o,1.72))*1.16*(o>1.5?1-(o-1.5)*.28:1),Math.cos(o)*1.02))}f[0].x=1e-4;let p=new r(new M(f,256),v(I,$));p.renderOrder=2,a.add(p);let L=new k({color:"#0c1a11",roughness:.5});for(let e=0;e<22;e++){let o=.03+i()*.07,t=new r(new x(o,o,o),L);t.position.z=i()*1.5-1,m.add(t),c.push({mesh:t,x:i(),y:i(),speed:.008+i()*.015,spin:i()*6})}C()}export{E as jelly};
