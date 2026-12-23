(function () {
  var P = 512;
  var DAYF = `
uniform vec4 WR,DY;uniform float WAS;
float box(vec2 u){vec2 h=(WR.zw-WR.xy)*.5,q=abs((u-(WR.xy+WR.zw)*.5)*vec2(WAS,1.))-h*vec2(WAS,1.)+.016;return length(max(q,0.))+min(max(q.x,q.y),0.)-.016;}
float dayM(vec2 u,float hy){
  if(DY.x<=0.&&DY.y<=0.)return 0.;
  float d=box(u),m=DY.y*smoothstep(.0012,-.0012,d);
  if(DY.x>0.)m=max(m,smoothstep(0.,1.,DY.x*2.6-max(d,0.)*1.5-abs(u.y-hy)*1.1));
  return m*smoothstep(DY.z-.02,DY.z+DY.w,u.y);
}`;
  var LINE_VS = `#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D S,C;uniform int A,B,N;uniform float M,T,K0,AS,WD,AMP,FL,GA,TH,CNT,PU,PG,LG,HA,HC,TG;uniform float GP[6],GG[6];uniform vec3 DR;uniform vec4 PL;uniform vec3 CM;uniform vec2 RES;
out float vX;out vec3 vC;out float vW;out float vT;
float hs(float n){return fract(sin(n*127.1)*43758.5453);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f)*2.-1.;}
vec3 cam(vec3 p){
  p.xy=p.xy*vec2(PL.z,PL.z*PL.w)+PL.xy;
  float cy=cos(CM.x),sy=sin(CM.x),cx=cos(CM.y),sx=sin(CM.y);
  p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  float w=max(.12,1.+p.z*.42);return vec3(p.xy/w,w);
}
vec3 at(float t,float s,out vec4 col){
  float x=t*float(${P - 1});int i=int(floor(x));int j=min(i+1,${P - 1});float f=x-float(i);
  vec4 a=mix(texelFetch(S,ivec2(i,A),0),texelFetch(S,ivec2(j,A),0),f),b=mix(texelFetch(S,ivec2(i,B),0),texelFetch(S,ivec2(j,B),0),f);
  vec4 ca=mix(texelFetch(C,ivec2(i,A),0),texelFetch(C,ivec2(j,A),0),f),cb=mix(texelFetch(C,ivec2(i,B),0),texelFetch(C,ivec2(j,B),0),f);
  float lag=hs(s+3.)*.22;
  float gi=mod(s,6.);float m=clamp(GP[int(gi)]*(1.+.55*LG)-(t*.33+lag)*LG,0.,1.);m=m*m*(3.-2.*m);
  vec4 q=mix(a,b,m);col=mix(ca,cb,m);
  float fly=sin(3.14159*m)*LG,g=mix(gi-2.5,floor(gi*.5)-1.,TG);
  q.y+=g*col.a;
  float sp=q.w*AMP+fly*.16,k=s*17.31;
  vec3 o=vec3(ns(t*3.1+k+T*.11),ns(t*2.7+k*1.7-T*.13),ns(t*2.3+k*2.3+T*.09))*.72+vec3(ns(t*9.+k*3.1+T*.2),ns(t*8.+k*.7-T*.17),0.)*.16;
  q.xyz+=o*sp*mix(.35,1.,hs(s+9.));
  col.rgb*=1.+fly*.4;
  return q.xyz;
}
void main(){
  float s=float(gl_InstanceID),t=float(gl_VertexID>>1)/float(N-1),sd=float(gl_VertexID&1)*2.-1.;
  vec4 c0,c1;float e=1./float(N-1);
  vec3 p=cam(at(t,s,c0)),n=cam(at(min(t+e,1.),s,c1)),l=cam(at(max(t-e,0.),s,c1));
  vec2 d=(n.xy-l.xy)*vec2(1.,1.);d/=max(length(d),1e-5);
  bool halo=s<K0;
  float dp=t-PU;if(HC>.5)dp-=floor(dp+.5);float pu=PG*(dp>0.?exp(-dp*dp*7000.):exp(-dp*dp*190.));
  float w=mix(halo?WD*13.:WD*(.55+1.1*hs(s+1.)),WD*(34.+58.*hs(s+2.)),TH)/pow(p.z,.8)*(1.+pu*(halo?.7:.9));
  vec2 q=p.xy+vec2(-d.y,d.x)*sd*w/RES.y*2.;
  float pulse=pow(.5+.5*sin(t*9.-T*1.1+hs(s)*6.28),6.);
  vX=sd;vC=c0.rgb*mix(halo?.055:mix(.25,1.,hs(s+5.))*(.62+1.1*pulse*FL),.34+.5*hs(s+5.),TH)*GA*clamp(CNT-s,0.,1.);
  float hd=PU-t;hd=HC>.5?fract(hd):hd;float pr=hd>=0.?exp(-hd*7.):exp(hd*70.);if(HC>.5)pr=max(pr,exp((hd-1.)*70.));
  vC*=mix(1.,.24+2.1*pr,HA);vC*=1.+pu*(halo?3.2:4.);vC+=vec3(.9,.95,1.)*pu*(halo?.05:.6)*GA;
  vC*=GG[int(mod(s,6.))]*smoothstep(DR.x-DR.z,DR.x,t)*(1.-smoothstep(DR.y,DR.y+DR.z,t));vW=halo?1.-TH:0.;vT=TH;
  gl_Position=vec4(q.x/AS,q.y,0.,1.);
}`;
  var LINE_FS = `#version 300 es
precision highp float;in float vX;in vec3 vC;in float vW,vT;uniform float HP,INK,HY;uniform vec4 TC,TC2;uniform vec3 CX;out vec4 o;${DAYF}
void main(){
  float x=abs(vX),a=vW>.5?pow(max(0.,1.-x),2.6):exp(-vX*vX*4.5);
  if(vT>.001){float e=1.-smoothstep(.90,1.,x);float g=(.09*(1.-x*x)+.62*pow(x,7.)+.85*exp(-pow((vX+.42)*9.,2.))+.22*exp(-pow((vX-.5)*5.,2.)))*e;a=mix(a,g,vT);}
  vec2 uv=gl_FragCoord.xy/vec2(HP*WAS,HP);float m=dayM(uv,HY);
  float k=CX.z*smoothstep(CX.x-CX.y,CX.x+CX.y,uv.x);vec4 tc=mix(TC,TC2,k);
  float lm=max(max(vC.r,vC.g),vC.b);vec3 cc=mix(vC,tc.rgb*lm,tc.a);
  if(INK>.5){if(vW>.5)discard;vec3 ik=mix(vec3(.80,.62,.42),1.-cc/max(lm,1e-4)*.8,.35);o=vec4(ik*min(1.,lm*1.1)*a*m*.8,1.);}
  else o=vec4(cc*a*(1.-m),1.);
}`;
  var FULL = "#version 300 es\nout vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var BLUR = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D X;uniform vec2 D;out vec4 o;
void main(){vec3 c=texture(X,uv).rgb*.1964;for(int i=1;i<5;i++){float w=i==1?.1747:i==2?.1210:i==3?.0668:.0393;vec2 d=D*(float(i)*1.6);c+=(texture(X,uv+d).rgb+texture(X,uv-d).rgb)*w;}o=vec4(c,1.);}`;
  var SCENE = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D L,G,G2;uniform vec2 RES;uniform float T,HY,WA,ST,SK,VG;uniform vec3 TN,TN2,CX;uniform float SX,LP;out vec4 o;${DAYF}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.28+ns(p*4.3+9.1)*.17;}
vec3 sky(vec2 u){
  float a=RES.x/RES.y,y=u.y-HY;vec2 q=vec2(u.x*a,u.y);
  vec3 c=mix(vec3(.026,.032,.043),vec3(.010,.013,.019),smoothstep(0.,.75,y));
  vec3 tn=mix(TN,TN2,CX.z*smoothstep(CX.x-CX.y,CX.x+CX.y,u.x));
  c+=tn*(.085*exp(-max(y,0.)*7.)+.020)*SK;
  float f=fb(vec2(q.x*1.3+T*.012,q.y*3.2-T*.004));
  c*=.72+.62*f;
  vec2 k=floor(q*95.);float s=h2(k);vec2 v=fract(q*95.)-.5-(vec2(h2(k+3.),h2(k+7.))-.5)*.7;
  c+=ST*step(.985,s)*smoothstep(.09,0.,length(v))*(.35+.4*sin(T*1.1+s*700.))*smoothstep(.04,.3,y)*vec3(.8,.9,1.);
  return c;
}
vec3 day(vec2 u){
  float a=RES.x/RES.y,y=u.y-HY,h=abs(y);
  vec3 d=mix(vec3(.985,.872,.770),vec3(.930,.915,.905),smoothstep(0.,.26,h));
  d=mix(d,vec3(.715,.805,.895),smoothstep(.16,.92,h));
  float f=fb(vec2(u.x*a*.9+T*.008,h*7.5+3.))-.5,f2=fb(vec2(u.x*a*2.1-T*.006,h*17.))-.5;
  d+=(f*vec3(.16,.10,.07)+f2*vec3(.05,.04,.04))*smoothstep(.02,.22,h)*smoothstep(1.,.35,h);
  vec2 s=vec2((u.x-SX)*a,y*1.5);float g=dot(s,s);
  d+=vec3(.12,.12,.10)*exp(-g*9.)+vec3(.05,.10,.14)*exp(-g*70.);
  return min(d,vec3(1.));
}
vec3 morning(vec2 u){
  float a=RES.x/RES.y,b=HY-u.y;
  if(b<0.)return mix(day(u),vec3(1.),exp(b*260.)*.7);
  float z=.16/(b+.012);vec2 w=vec2((u.x-.5)*a*z*2.6,z*3.2);
  float r1=ns(w*vec2(1.1,2.3)+vec2(T*.21,T*.62))-.5,r2=ns(w*vec2(3.3,6.1)+vec2(-T*.33,T*.9))-.5;
  float rip=r1*.65+r2*.35,am=clamp(b*3.,0.,1.);
  vec3 d=day(vec2(u.x+rip*.04*am,HY+b*1.05+rip*.10*am));
  d=mix(d,vec3(.500,.650,.770),.20+.55*smoothstep(0.,.42,b));
  d+=rip*vec3(.16,.15,.14)*(.35+am);
  float lane=exp(-pow((u.x-SX)*a*(3.6-3.*min(b*2.,.8)),2.));
  d+=vec3(.40,.30,.20)*lane*smoothstep(.02,.34,rip+.12)*exp(-b*3.);
  return clamp(d,0.,1.);
}
void main(){
  float a=RES.x/RES.y;vec3 c;vec2 u=uv;float mo=dayM(u,HY);
  float below=HY-u.y;
  if(mo>.999){o=vec4(morning(u)+(h2(gl_FragCoord.xy+fract(T)*37.)-.5)/170.,1.);return;}
  vec3 air=sky(u)+texture(G,u).rgb*.80+texture(G2,u).rgb*(.95+.55*fb(vec2(u.x*a*2.2-T*.03,u.y*3.+T*.02)));
  c=air;
  if(below>0.&&WA>.001){
    float z=.16/(below+.012);
    vec2 w=vec2((u.x-.5)*a*z*2.6,z*3.2);
    float r1=ns(w*vec2(1.1,2.3)+vec2(T*.21,T*.62))-.5,r2=ns(w*vec2(3.3,6.1)+vec2(-T*.33,T*.9))-.5,r3=ns(w*vec2(9.,15.)+vec2(T*.5,T*1.3))-.5;
    float rip=(r1*.62+r2*.26+r3*.08),am=clamp(below*2.6,0.,1.);
    vec2 m=vec2(u.x+rip*.030*(.25+am)/a*1.6,HY+below*1.02+rip*.055*(.15+am));
    vec3 rf=vec3(0.);
    for(int i=0;i<5;i++){float f=float(i);vec2 q=m+vec2(0.,(f-2.)*.010*(.3+below*5.));rf+=texture(L,q).rgb*.17+texture(G,q).rgb*.10;}
    vec3 wt=vec3(.007,.010,.015)+sky(vec2(u.x,HY+below))*.42;
    float fr=mix(1.,.42,smoothstep(0.,.55,below));
    wt+=rf*fr*(.72+1.5*max(0.,rip))*(1.-clamp(DY.y*2.*(WR.w-WR.y),0.,1.));
    wt+=texture(G2,vec2(u.x,min(1.,HY+below*.7))).rgb*(.45+.9*max(0.,r2+r3));
    float gl=pow(max(0.,r2+r3*.8+.18),3.)*2.2;
    wt+=TN*gl*exp(-below*7.)*.11*SK;
    if(LP>.001){
      float cx=(WR.x+WR.z)*.5,hw=(WR.z-WR.x)*.5,dn=max(0.,WR.y-u.y),wd=hw*(.94-.5*smoothstep(0.,.5,dn));
      float px=abs(u.x-cx+rip*.10*(.4+am)),ln=smoothstep(wd,wd*.55,px)*exp(-dn*3.2);
      wt+=mix(vec3(.80,.72,.64),vec3(.44,.58,.76),smoothstep(0.,.35,dn))*ln*LP*(.30+1.5*smoothstep(-.06,.28,rip));
    }
    c=mix(c,wt,WA*smoothstep(0.,.003,below));
  }
  vec2 e=(uv-.5)*vec2(1.,.9);c*=1.-VG*dot(e,e)*1.5;
  if(mo>0.){vec3 d=morning(u);
    if(DY.z>-.4){float e=smoothstep(DY.z-.02,DY.z+DY.w,u.y);
      vec3 k=mix(vec3(.13,.14,.24),vec3(.44,.41,.49),smoothstep(.10,.46,e));
      k=mix(k,vec3(.805,.70,.635),smoothstep(.40,.74,e));
      d=mix(k,d,smoothstep(.70,.98,e));
      mo=smoothstep(0.,.42,mo);c=mix(c,d,mo);
    }else c=mix(c,d,mo)+mo*(1.-mo)*vec3(.34,.16,.10)*DY.x;}
  c+=(h2(gl_FragCoord.xy+fract(T)*37.)-.5)/170.;
  o=vec4(c,mo);
}`;
  var TONE = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D X;uniform vec2 V;out vec4 o;
void main(){vec4 x=texture(X,uv);vec3 c=max(x.rgb,0.);c*=1.12*(1.-V.x*smoothstep(.46,.14,uv.x))*(1.-V.y*smoothstep(.56,.42,uv.y));c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(mix(pow(clamp(c,0.,1.),vec3(.86)),clamp(x.rgb,0.,1.),clamp(x.a,0.,1.)),1.);}`;

  var LEVELS = [{ q: 1, n: 1, p: 512 }, { q: 0.8, n: 0.8, p: 512 }, { q: 0.64, n: 0.6, p: 256 }, { q: 0.5, n: 0.42, p: 256 }];

  function pick(list, k) { var s = list.slice().sort(function (a, b) { return a - b; }); return s[Math.min(s.length - 1, Math.floor(s.length * k))]; }

  function governor() {
    var g = { level: 0, held: false, limited: false }, base = [], win = [], probe = null, refresh = 0, slow = 0, good = 0, ups = 1, wait = false, jank = [], span = 0;
    function clear() { win = []; slow = 0; good = 0; jank = []; span = 0; }
    g.base = function (ms) { if (ms > 3 && ms < 60 && base.length < 40) base.push(ms); };
    g.skip = function () { clear(); probe = null; };
    g.block = function (on) { if (wait !== on) { wait = on; clear(); } };
    g.probing = function () { return !!probe; };
    g.refresh = function () { return refresh; };
    g.pace = function (ms) {
      if (g.held) return;
      if (ms > 1000) return g.skip();
      ms = Math.min(ms, 200);
      if (probe) {
        probe.push(ms);
        if (probe.length < 11) return;
        var free = pick(probe.slice(2), 0.5), med0 = pick(win, 0.5);
        probe = null;
        if (free < med0 * 0.8) { refresh = Math.min(refresh, free); g.level++; }
        else { refresh = med0; g.limited = true; }
        return clear();
      }
      win.push(ms);
      if (win.length > 45) win.shift();
      var sum = 0;
      for (var i = 0; i < win.length; i++) sum += win[i];
      if (win.length < 8 || win.length < 45 && sum < 1000) return;
      if (!refresh) refresh = base.length > 7 ? pick(base, 0.3) : Math.min(34, pick(win, 0.3));
      refresh = Math.min(refresh, Math.max(4, pick(win, 0.3)));
      if (wait) return;
      span += ms;
      if (ms > Math.max(25, refresh * 1.7)) { jank.push(span); good = 0; }
      while (jank.length && span - jank[0] > 2500) jank.shift();
      if (jank.length > 4 && jank[jank.length - 1] - jank[0] > 300 && g.level < LEVELS.length - 1) { g.level++; return clear(); }
      if (pick(win, 0.5) > Math.max(20, refresh * 1.35)) { slow += ms; good = 0; } else { good += ms; slow = 0; }
      if (slow > 1000 && g.level < LEVELS.length - 1) probe = [];
      else if (slow > 2000) g.held = true;
      else if (good > 6000 && g.level > 0 && ups > 0) { ups--; g.level--; clear(); }
    };
    return g;
  }

  window.pyLight = function (cv, rows, on) {
    var gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    var dead = false, ok = false, par, line, blur, scene, tone, jobs, tp, tc, W = 0, H = 0, R = {}, gov = governor(), used = 0;
    function start(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (d) { var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p);
      return p;
    }
    function finish(p) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(p)); fail(); return null; }
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    function fail() { if (!dead) { dead = true; ok = false; on("lost"); } }
    function ready() {
      if (ok || dead) return ok;
      if (par) for (var i = 0; i < jobs.length; i++) if (!gl.getProgramParameter(jobs[i], par.COMPLETION_STATUS_KHR)) return false;
      line = finish(jobs[0]); blur = finish(jobs[1]); scene = finish(jobs[2]); tone = finish(jobs[3]);
      ok = !dead;
      return ok;
    }
    function edge(t, k) {
      ["MIN_FILTER", "MAG_FILTER"].forEach(function (n) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + n], k); });
      ["WRAP_S", "WRAP_T"].forEach(function (n) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + n], gl.CLAMP_TO_EDGE); });
    }
    function data(arr) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, P, rows.length, 0, gl.RGBA, gl.FLOAT, arr);
      edge(t, gl.NEAREST);
      return t;
    }
    var pos = new Float32Array(P * rows.length * 4), col = new Float32Array(P * rows.length * 4);
    rows.forEach(function (r, i) { pos.set(r.pos, i * P * 4); col.set(r.col, i * P * 4); });
    function target(w, h) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      edge(t, gl.LINEAR);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t: t, f: f, w: w, h: h, free: function () { gl.deleteTexture(t); gl.deleteFramebuffer(f); } };
    }
    function fit() {
      used = gov.level;
      gov.block(false);
      if (dead) return;
      var d = Math.min(devicePixelRatio || 1, 1.3) * LEVELS[used].q, w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
      var cap = Math.sqrt(2.0e6 / (w * d * h * d)); if (cap < 1) d *= cap;
      var nw = Math.max(16, Math.round(w * d)), nh = Math.max(16, Math.round(h * d));
      if (nw === W && nh === H && R.hdr) return;
      W = nw; H = nh;
      cv.width = W; cv.height = H;
      Object.keys(R).forEach(function (k) { R[k].free(); });
      R = { hdr: target(W, H), half: target(W >> 1, H >> 1), a: target(W >> 2, H >> 2), b: target(W >> 2, H >> 2), c: target(W >> 4, H >> 4), d: target(W >> 4, H >> 4), e: target(W >> 3, H >> 3), g: target(W >> 3, H >> 3) };
    }
    function build() {
      if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return false;
      dead = false; ok = false; R = {}; W = H = 0;
      par = gl.getExtension("KHR_parallel_shader_compile");
      jobs = [start(LINE_VS, LINE_FS), start(FULL, BLUR), start(FULL, SCENE), start(FULL, TONE)];
      gl.bindVertexArray(gl.createVertexArray());
      tp = data(pos); tc = data(col);
      fit();
      return true;
    }
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); fail(); });
    cv.addEventListener("webglcontextrestored", function () { if (build()) { gov.skip(); on("back"); } });
    if (!build()) return null;
    function bind(t, unit, loc) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); }
    function to(r) { gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.f : null); gl.viewport(0, 0, r ? r.w : W, r ? r.h : H); }
    var ZERO = new Float32Array(6), ONE = new Float32Array([1, 1, 1, 1, 1, 1]);
    function dayU(u, s, a) { gl.uniform4fv(u.WR, s.wr); gl.uniform4f(u.DY, s.day, s.win, s.edge, s.soft); gl.uniform1f(u.WAS, a); }
    function lines(s, w, h, wd, ink) {
      var u = line.u, lv = LEVELS[gov.level], cnt = Math.max(3, s.count * lv.n), n = lv.p;
      gl.useProgram(line.p); bind(tp, 0, u.S); bind(tc, 1, u.C);
      gl.enable(gl.BLEND);
      if (ink) gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_COLOR, gl.ZERO, gl.ONE); else gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      gl.uniform1i(u.N, n); gl.uniform1f(u.INK, ink ? 1 : 0); gl.uniform1f(u.HP, h); gl.uniform1f(u.HY, s.hor); dayU(u, s, w / h);
      gl.uniform4fv(u.TC, s.tc); gl.uniform4fv(u.TC2, s.tc2); gl.uniform3fv(u.CX, s.cx);
      gl.uniform1f(u.T, s.t); gl.uniform1f(u.AS, w / h); gl.uniform2f(u.RES, w, h); gl.uniform1f(u.FL, s.flow);
      if (s.main > 0.002) {
        gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 0); gl.uniform1f(u.LG, 0); gl.uniform1fv(u.GP, ZERO); gl.uniform1fv(u.GG, ONE); gl.uniform1f(u.TG, 0); gl.uniform1f(u.HA, 0); gl.uniform1f(u.HC, 0); gl.uniform3fv(u.DR, s.mdr); gl.uniform1f(u.K0, 1); gl.uniform1f(u.WD, wd * 0.8); gl.uniform1f(u.AMP, 1); gl.uniform1f(u.GA, s.main);
        gl.uniform1f(u.TH, 0); gl.uniform1f(u.CNT, 99); gl.uniform1f(u.PG, 0); gl.uniform1f(u.PU, 0);
        gl.uniform4f(u.PL, 0, s.hor * 2 - 1, 1, 1); gl.uniform3f(u.CM, 0, 0, 0);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, n * 2, 7);
      }
      if (s.gain > 0.002) {
        gl.uniform3f(u.CM, s.yaw, s.pitch, 0);
        gl.uniform1i(u.A, s.a); gl.uniform1i(u.B, s.b); gl.uniform1f(u.LG, s.lag); gl.uniform1fv(u.GP, s.gp); gl.uniform1fv(u.GG, s.gg); gl.uniform1f(u.TG, s.trio); gl.uniform1f(u.HA, s.head); gl.uniform1f(u.HC, s.closed); gl.uniform3fv(u.DR, s.dr); gl.uniform1f(u.K0, 3); gl.uniform1f(u.WD, wd); gl.uniform1f(u.AMP, s.amp); gl.uniform1f(u.GA, s.gain * Math.min(1.35, Math.pow(1 / lv.n, 0.4)));
        gl.uniform1f(u.TH, s.thick); gl.uniform1f(u.CNT, cnt); gl.uniform1f(u.PU, s.pulse); gl.uniform1f(u.PG, s.spark);
        gl.uniform4f(u.PL, s.x, s.y, s.scale, s.ys);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, n * 2, Math.ceil(cnt));
      }
      gl.disable(gl.BLEND);
    }
    function pass(src, dst, dx, dy) { to(dst); gl.useProgram(blur.p); bind(src.t, 0, blur.u.X); gl.uniform2f(blur.u.D, dx / src.w, dy / src.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    return {
      fit: fit,
      ready: ready,
      gov: gov,
      pending: function () { return used !== gov.level; },
      pace: function (ms) { gov.pace(ms); if (used !== gov.level) gov.block(true); },
      quality: function () { return [W, H, LEVELS[gov.level].q, gov.level, +gov.refresh().toFixed(1), gov.held]; },
      draw: function (s) {
        if (dead || !ready()) return false;
        if (gov.probing()) return true;
        var wd = H / 900 * 1.25, day = s.day >= 1 && s.edge < -0.4;
        to(R.half); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (!day) lines(s, R.half.w, R.half.h, wd * 0.62);
        pass(R.half, R.a, 1, 0); pass(R.a, R.b, 0, 1); pass(R.b, R.c, 2, 0); pass(R.c, R.d, 0, 1.6); pass(R.d, R.c, 2.2, 0); pass(R.c, R.d, 0, 2.2); pass(R.d, R.e, 0.9, 0); pass(R.e, R.g, 0, 1.8);
        to(R.hdr); gl.useProgram(scene.p); var u = scene.u;
        bind(R.half.t, 0, u.L); bind(R.b.t, 1, u.G); bind(R.g.t, 2, u.G2);
        gl.uniform2f(u.RES, W, H); gl.uniform1f(u.T, s.t); gl.uniform1f(u.HY, s.hor); gl.uniform1f(u.WA, s.water); gl.uniform1f(u.ST, s.stars); gl.uniform1f(u.SK, s.sky); gl.uniform1f(u.VG, 0.75); gl.uniform3fv(u.TN, s.tint);
        dayU(u, s, W / H); gl.uniform3fv(u.TN2, s.tint2); gl.uniform3fv(u.CX, s.cx); gl.uniform1f(u.LP, s.path); gl.uniform1f(u.SX, s.sun);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!day) lines(s, W, H, wd);
        if (s.day > 0) lines(s, W, H, wd, true);
        to(null); gl.useProgram(tone.p); bind(R.hdr.t, 0, tone.u.X); gl.uniform2f(tone.u.V, s.veilx || 0, s.veily || 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
      }
    };
  };

  var WHITE = [0.80, 0.90, 1.0], SKY = [0.20, 0.62, 1.0], CORAL = [1.0, 0.34, 0.20], GREEN = [0.20, 0.88, 0.48], RED = [1.0, 0.22, 0.18], AMBER = [1.0, 0.66, 0.26], VIOLET = [0.52, 0.40, 1.0];
  function mix(a, b, t) { return a.map(function (x, i) { return x + (b[i] - x) * t; }); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ss(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function shape(f) {
    var pos = new Float32Array(P * 4), col = new Float32Array(P * 4);
    for (var i = 0; i < P; i++) {
      var r = f(i / (P - 1)), c = r[4] || WHITE, g = r[5] === undefined ? 1 : r[5];
      pos.set([r[0], r[1], r[2] || 0, r[3] === undefined ? 0.02 : r[3]], i * 4);
      col.set([c[0] * g, c[1] * g, c[2] * g, r[6] || 0], i * 4);
    }
    return { pos: pos, col: col };
  }
  function path(pts, opt) {
    opt = opt || {};
    var segs = [], tot = 0, i;
    for (i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], cut = b[2] === "gap", l = cut ? 0 : Math.hypot(b[0] - a[0], b[1] - a[1]) * (b[4] || 1); segs.push({ a: a, b: b, cut: cut, l: l, n: cut ? 3 : 1 }); tot += l; }
    var free = P - 1 - segs.reduce(function (n, s) { return n + s.n; }, 0), rest = free;
    segs.forEach(function (s) { var add = Math.min(rest, Math.floor(free * s.l / tot)); s.n += add; rest -= add; });
    segs[0].n += rest;
    var out = [], start = pts[0];
    out.push([start[0], start[1], 0]);
    segs.forEach(function (s) { for (var k = 1; k <= s.n; k++) { var t = k / s.n; out.push([s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t, s.cut ? 1 : 0, s.b[3]]); } });
    return shape(function (t) { var o = out[Math.min(P - 1, Math.round(t * (P - 1)))]; return [o[0], o[1], 0, opt.spread === undefined ? 0.012 : opt.spread, o[3] || opt.color || WHITE, o[2] ? 0 : opt.gain === undefined ? 1 : opt.gain]; });
  }
  function bez(a, b, c, d, n, col) { var o = []; for (var i = 1; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1], 0, col]); } return o; }
  function circ(x, y, r, n, col, from) { var o = []; for (var i = 0; i <= n; i++) { var a = (from || 0) + i / n * Math.PI * 2; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 0, col]); } return o; }
  function gap(p) { var q = p.slice(); q[2] = "gap"; return q; }
  function poly() { var o = []; Array.prototype.forEach.call(arguments, function (a) { a.forEach(function (p, i) { o.push(i === 0 && o.length ? gap(p) : p); }); }); return o; }

  window.pyShapes = { shape: shape, path: path, bez: bez, circ: circ, poly: poly, gap: gap, ss: ss, mix: mix, cl: cl, C: { WHITE: WHITE, SKY: SKY, CORAL: CORAL, GREEN: GREEN, RED: RED, AMBER: AMBER, VIOLET: VIOLET } };
})();
