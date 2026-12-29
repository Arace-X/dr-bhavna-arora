// Live 3D view inside a blood vessel. No libraries, drawn on the graphics card.
// vessel3d(canvas) returns { set(kind, level), play(on), load() }. Kinds: sugar, bp, fever. Level 0 to 1.
window.vessel3d = (canvas, onready = () => {}) => {
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power", preserveDrawingBuffer: !!window.VESSEL_STILL });
  if (!gl) return { ok: false, set() {}, play() {}, load() {} };
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision highp float;
uniform vec2 R,M; uniform float T,ill,S,shift,flow,beat;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 path(float z){return vec2(sin(z*.21)*.6,cos(z*.17)*.4);}
float tight(){return S>.5&&S<1.5?1.-.44*ill:1.;}
float wall(vec3 p){
 vec2 q=p.xy-path(p.z); float a=atan(q.y,q.x),r=1.45*tight()+beat*.09;
 r+=.05*sin(p.x*2.7+p.z*1.1)*sin(p.y*2.9-p.z*.8)+.025*sin(p.z*3.1+a*2.);
 if(S>.5&&S<1.5) r-=ill*.20*pow(.5+.5*sin(p.z*1.1+a),3.);
 return (r-length(q))*.7;
}
float disc(vec3 q){float r=length(q.xz),t=.028+.045*smoothstep(.02,.17,r);vec2 d=vec2(max(r-.19,0.),max(abs(q.y)-t*.55,0.));return length(d)-.052;}
float cells(vec3 p,out float id){
 float d=9.; id=0.;
 for(int i=0;i<4;i++){ float f=float(i),z=p.z-flow*(1.+.12*f)+f*.47,c=floor(z/1.7); vec3 q=vec3(p.xy-path(p.z),mod(z,1.7)-.85);
  float a=h(vec3(c,f,3.))*6.283,e=(.52+.52*h(vec3(c,f,9.)))*tight(); q.xy-=vec2(cos(a),sin(a))*e; float b=length(q)-.26;
  if(b<.12){ q.xy*=rot(T*.5+c*2.); q.yz*=rot(T*.35+c+f); b=disc(q)*.8; } if(b<d){d=b;id=c*7.+f;} }
 return d;
}
float extra(vec3 p,out float id){
 float d=9.; id=0.; if(S>.5&&S<1.5) return d; float amt=S<.5?.10+.90*ill:ill;
 for(int i=0;i<4;i++){ float f=float(i),per=S<.5?.95:1.5,z=p.z-flow*(.8+.1*f)+f*.31,c=floor(z/per); if(h(vec3(c,f,21.))>amt) continue;
  vec3 q=vec3(p.xy-path(p.z),mod(z,per)-.5*per); float a=h(vec3(c,f,13.))*6.283,e=.42+.78*h(vec3(c,f,19.)); q.xy-=vec2(cos(a),sin(a))*e;
  float s=S<.5?.055+.035*h(vec3(c,f,5.)):.13+.05*h(vec3(c,f,5.)),b=length(q)-s*1.9;
  if(b<.1){ q.xy*=rot(T*.6+c+f); q.yz*=rot(T*.45+c);
   if(S<.5){ vec3 w=abs(q)-s; b=length(max(w,0.))+min(max(w.x,max(w.y,w.z)),0.)-.012; }
   else { vec3 u=normalize(q+1e-4); float k=pow(abs(sin(u.x*6.5)*sin(u.y*6.5+1.)*sin(u.z*6.5+2.)),1.6); b=(length(q)-s-.10*k)*.5; } }
  if(b<d){d=b;id=c*5.+f;} }
 return d;
}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/min(R.y,R.x*1.1); uv.x-=shift;
 float cz=T*.12; vec3 ro=vec3(path(cz),cz); ro.xy+=M*.16*tight(); vec3 ta=vec3(path(cz+3.),cz+3.);
 vec3 f=normalize(ta-ro),s=normalize(cross(vec3(0,1,0),f)),u=cross(f,s);
 if(S>1.5) uv+=ill*.006*vec2(sin(uv.y*22.+T*3.),cos(uv.x*19.+T*2.6));
 vec3 rd=normalize(f*.95+s*(uv.x+M.x*.10)+u*(uv.y+M.y*.10));
 float t=.45,d=1.,kind=0.,id=0.,near=9.; vec3 p;
 for(int i=0;i<54;i++){ p=ro+rd*t; float k; d=wall(p); kind=0.;
  float c=cells(p,k); if(c<d){d=c;kind=1.;id=k;}
  c=extra(p,k); near=min(near,max(c,0.)+t*.012); if(c<d){d=c;kind=2.;id=k;}
  if(d<.003+t*.0012||t>13.)break; t+=clamp(d,.008+t*.003,.7); }
 vec2 e=vec2(.006,0); vec3 N; float k;
 if(kind<.5){ N=vec3(wall(p+e.xyy)-wall(p-e.xyy),wall(p+e.yxy)-wall(p-e.yxy),wall(p+e.yyx)-wall(p-e.yyx)); N=normalize(N)+.16*(vec3(n(p*6.),n(p*6.+3.),n(p*6.+7.))-.5); }
 else if(kind<1.5) N=vec3(cells(p+e.xyy,k)-cells(p-e.xyy,k),cells(p+e.yxy,k)-cells(p-e.yxy,k),cells(p+e.yyx,k)-cells(p-e.yyx,k));
 else N=vec3(extra(p+e.xyy,k)-extra(p-e.xyy,k),extra(p+e.yxy,k)-extra(p-e.yxy,k),extra(p+e.yyx,k)-extra(p-e.yyx,k));
 N=normalize(N); vec3 V=-rd,L=normalize(V+vec3(.45,.75,-.1)); float df=clamp(dot(N,L)*.65+.35,0.,1.),fr=pow(1.-clamp(dot(N,V),0.,1.),3.),sp=pow(clamp(dot(reflect(-L,N),V),0.,1.),kind>1.5?60.:34.);
 float fog=exp(-t*(S>1.5?.19:.17)); vec3 base,rim=vec3(1.,.42,.38),deep=vec3(.13,.01,.05);
 if(kind<.5){ base=mix(vec3(.80,.20,.23),S>.5&&S<1.5?vec3(.80,.36,.20):S>1.5?vec3(.95,.27,.10):vec3(.74,.18,.26),ill);
  base*=.72+.5*n(p*2.1); float v=1.-smoothstep(0.,.05,abs(n(p*2.4+n(p*4.)*.6)-.5)); base=mix(base,vec3(.38,.02,.07),v*.45);
  if(S>.5&&S<1.5){ vec2 q=p.xy-path(p.z); float pl=pow(.5+.5*sin(p.z*1.1+atan(q.y,q.x)),3.); base=mix(base,vec3(1.,.76,.36),pl*ill*.8); } }
 else if(kind<1.5){ base=vec3(.86,.05,.08)*(.85+.3*h(vec3(id,1.,2.))); }
 else if(S<.5){ base=vec3(1.,.97,.92); rim=vec3(1.,.85,.5); }
 else { base=mix(vec3(.18,.62,.60),vec3(.42,.78,.36),step(.5,h(vec3(id,2.,4.)))); rim=vec3(.6,1.,.9); }
 vec3 col=base*(.14+1.2*df)*1.45+rim*fr*.6+sp*(kind>1.5?1.:.6); col=mix(deep,col,clamp(fog*1.25,0.,1.));
 if(S<.5) col+=vec3(1.,.80,.45)*.010/(near*near*14.+.028)*ill*fog*1.6;
 if(S>1.5) col*=mix(vec3(1.),vec3(1.18,.92,.74),ill);
 col+=beat*vec3(.07,.01,.01);
 col=col/(1.+col*.26); col=pow(max(col,0.),vec3(.94)); vec2 c=gl_FragCoord.xy/R-.5; col*=1.-.55*dot(c,c);
 gl_FragColor=vec4(col,1.);
}`;
  const U = {}; let pr = null, ready = false;
  // The graphics program is prepared in the background; a still picture shows until it is ready.
  const load = () => {
    if (pr) return;
    const par = gl.getExtension("KHR_parallel_shader_compile");
    pr = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    const check = () => {
      if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return setTimeout(check, 60);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return console.warn("3D view unavailable", gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      ["R", "M", "T", "ill", "S", "shift", "flow", "beat"].forEach((k) => (U[k] = gl.getUniformLocation(pr, k)));
      ready = api.ready = true; draw(); onready();
    };
    setTimeout(check, 0);
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let scene = 0, ill = 0, goal = 0, flow = 3, beat = 0, ph = 0, on = false, raf = 0, last = 0, time = window.VESSEL_STILL || 3, mx = 0, my = 0, tx = 0, ty = 0, q = 1, slow = 0;
  const draw = () => {
    const w = canvas.clientWidth, hh = canvas.clientHeight; if (!w || !ready) return;
    const k = q * Math.min(devicePixelRatio || 1, 1.5, 1150 / Math.max(w, hh)), W = Math.round(w * k), H = Math.round(hh * k);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
    gl.uniform2f(U.R, W, H); gl.uniform2f(U.M, mx, my); gl.uniform1f(U.T, time); gl.uniform1f(U.ill, ill); gl.uniform1f(U.S, scene); gl.uniform1f(U.shift, w > 900 ? +(canvas.dataset.shift || 0) : 0); gl.uniform1f(U.flow, flow); gl.uniform1f(U.beat, beat);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now) => {
    if (!on) return; raf = requestAnimationFrame(tick);
    const gap = now - last; if (gap < 30 || !ready) return; last = now;
    const dt = Math.min(gap, 60) / 1000;
    // Slower phones get a lighter picture instead of a jerky one.
    if (gap > 48 && gap < 1000) { if (++slow > 3 && q > 0.45) { q *= 0.8; slow = 0; } } else slow = Math.max(0, slow - 1);
    time += dt; ill += (goal - ill) * Math.min(1, dt * 4);
    // the heartbeat drives the flow: faster and harder as pressure or fever rises
    ph = (ph + dt * (1.05 + (scene ? ill * 0.75 : 0))) % 1; beat = Math.exp(-ph * 7) * (1 - Math.exp(-ph * 40)) * (scene === 1 ? 0.7 + ill * 1.1 : 0.7);
    flow += dt * (0.55 + beat * 2.6); mx += (tx - mx) * 0.08; my += (ty - my) * 0.08; draw();
  };
  canvas.parentElement.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = (0.5 - (e.clientY - r.top) / r.height) * 2; });
  addEventListener("resize", () => { if (!on || still) draw(); });
  const api = {
    ok: true, ready: false, load,
    set(name, level) { scene = { sugar: 0, bp: 1, fever: 2 }[name]; goal = level; if (still || window.VESSEL_STILL) { ill = goal; draw(); } },
    play(v) { if (v && !on && !still) { on = true; last = performance.now(); raf = requestAnimationFrame(tick); } else if (!v) { on = false; cancelAnimationFrame(raf); } }
  };
  return api;
};
