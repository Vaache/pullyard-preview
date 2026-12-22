(function () {
  var P = 512;
  var LINE_VS = `#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D S,C;uniform int A,B;uniform float M,T,K0,AS,WD,AMP,FL,GA;uniform vec4 PL;uniform vec3 CM;uniform vec2 RES;
out float vX;out vec3 vC;out float vW;
float hs(float n){return fract(sin(n*127.1)*43758.5453);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f)*2.-1.;}
vec3 cam(vec3 p){
  p.xy=p.xy*PL.z+PL.xy;
  float cy=cos(CM.x),sy=sin(CM.x),cx=cos(CM.y),sx=sin(CM.y);
  p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  float w=max(.12,1.+p.z*.42);return vec3(p.xy/w,w);
}
vec3 at(float t,float s,out vec4 col){
  float x=t*float(${P - 1});int i=int(floor(x));int j=min(i+1,${P - 1});float f=x-float(i);
  vec4 a=mix(texelFetch(S,ivec2(i,A),0),texelFetch(S,ivec2(j,A),0),f),b=mix(texelFetch(S,ivec2(i,B),0),texelFetch(S,ivec2(j,B),0),f);
  vec4 ca=mix(texelFetch(C,ivec2(i,A),0),texelFetch(C,ivec2(j,A),0),f),cb=mix(texelFetch(C,ivec2(i,B),0),texelFetch(C,ivec2(j,B),0),f);
  float lag=hs(s+3.)*.22;
  float m=clamp((M*1.55-t*.33-lag),0.,1.);m=m*m*(3.-2.*m);
  vec4 q=mix(a,b,m);col=mix(ca,cb,m);
  float fly=sin(3.14159*m),g=mod(s,6.)-2.5;
  q.y+=g*col.a;
  float sp=q.w*AMP+fly*.16,k=s*17.31;
  vec3 o=vec3(ns(t*3.1+k+T*.11),ns(t*2.7+k*1.7-T*.13),ns(t*2.3+k*2.3+T*.09))*.72+vec3(ns(t*9.+k*3.1+T*.2),ns(t*8.+k*.7-T*.17),0.)*.16;
  q.xyz+=o*sp*mix(.35,1.,hs(s+9.));
  col.rgb*=1.+fly*.4;
  return q.xyz;
}
void main(){
  float s=float(gl_InstanceID),t=float(gl_VertexID>>1)/float(${P - 1}),sd=float(gl_VertexID&1)*2.-1.;
  vec4 c0,c1;float e=1./float(${P - 1});
  vec3 p=cam(at(t,s,c0)),n=cam(at(min(t+e,1.),s,c1)),l=cam(at(max(t-e,0.),s,c1));
  vec2 d=(n.xy-l.xy)*vec2(1.,1.);d/=max(length(d),1e-5);
  bool halo=s<K0;
  float w=(halo?WD*13.:WD*(.55+1.1*hs(s+1.)))/pow(p.z,.8);
  vec2 q=p.xy+vec2(-d.y,d.x)*sd*w/RES.y*2.;
  float jump=1.;
  float pulse=pow(.5+.5*sin(t*9.-T*1.1+hs(s)*6.28),6.);
  vX=sd;vC=c0.rgb*jump*(halo?.055:mix(.25,1.,hs(s+5.))*(.62+1.1*pulse*FL))*GA;vW=halo?1.:0.;
  gl_Position=vec4(q.x/AS,q.y,0.,1.);
}`;
  var LINE_FS = `#version 300 es
precision highp float;in float vX;in vec3 vC;in float vW;out vec4 o;
void main(){float a=vW>.5?pow(max(0.,1.-abs(vX)),2.6):exp(-vX*vX*4.5);o=vec4(vC*a,1.);}`;
  var FULL = "#version 300 es\nout vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var BLUR = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D X;uniform vec2 D;out vec4 o;
void main(){vec3 c=texture(X,uv).rgb*.1964;for(int i=1;i<5;i++){float w=i==1?.1747:i==2?.1210:i==3?.0668:.0393;vec2 d=D*(float(i)*1.6);c+=(texture(X,uv+d).rgb+texture(X,uv-d).rgb)*w;}o=vec4(c,1.);}`;
  var SCENE = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D L,G,G2;uniform vec2 RES;uniform float T,HY,WA,ST,SK,VG;uniform vec3 TN;out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.28+ns(p*4.3+9.1)*.17;}
vec3 sky(vec2 u){
  float a=RES.x/RES.y,y=u.y-HY;vec2 q=vec2(u.x*a,u.y);
  vec3 c=mix(vec3(.026,.032,.043),vec3(.010,.013,.019),smoothstep(0.,.75,y));
  c+=TN*(.085*exp(-max(y,0.)*7.)+.020)*SK;
  float f=fb(vec2(q.x*1.3+T*.012,q.y*3.2-T*.004));
  c*=.72+.62*f;
  vec2 k=floor(q*95.);float s=h2(k);vec2 v=fract(q*95.)-.5-(vec2(h2(k+3.),h2(k+7.))-.5)*.7;
  c+=ST*step(.985,s)*smoothstep(.09,0.,length(v))*(.35+.4*sin(T*1.1+s*700.))*smoothstep(.04,.3,y)*vec3(.8,.9,1.);
  return c;
}
void main(){
  float a=RES.x/RES.y;vec3 c;vec2 u=uv;
  float below=HY-u.y;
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
    wt+=rf*fr*(.72+1.5*max(0.,rip));
    wt+=texture(G2,vec2(u.x,min(1.,HY+below*.7))).rgb*(.45+.9*max(0.,r2+r3));
    float gl=pow(max(0.,r2+r3*.8+.18),3.)*2.2;
    wt+=TN*gl*exp(-below*7.)*.11*SK;
    c=mix(c,wt,WA*smoothstep(0.,.003,below));
  }
  vec2 e=(uv-.5)*vec2(1.,.9);c*=1.-VG*dot(e,e)*1.5;
  c+=(h2(gl_FragCoord.xy+fract(T)*37.)-.5)/170.;
  o=vec4(c,1.);
}`;
  var TONE = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D X;uniform vec2 V;out vec4 o;
void main(){vec3 c=texture(X,uv).rgb;c*=1.12*(1.-V.x*smoothstep(.40,.16,uv.x))*(1.-V.y*smoothstep(.52,.40,uv.y)*smoothstep(.06,.18,uv.y));c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(.86)),1.);}`;

  window.pyLight = function (cv, rows) {
    var gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl || !gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
    var dead = false;
    function start(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (d) { var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s); gl.attachShader(p, s); });
      gl.linkProgram(p);
      return p;
    }
    function finish(p) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { dead = true; console.warn(gl.getProgramInfoLog(p)); }
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p: p, u: u };
    }
    var par = gl.getExtension("KHR_parallel_shader_compile"), ok = false, line, blur, scene, tone;
    var jobs = [start(LINE_VS, LINE_FS), start(FULL, BLUR), start(FULL, SCENE), start(FULL, TONE)];
    gl.bindVertexArray(gl.createVertexArray());
    function ready() {
      if (ok || dead) return ok;
      if (par) for (var i = 0; i < jobs.length; i++) if (!gl.getProgramParameter(jobs[i], par.COMPLETION_STATUS_KHR)) return false;
      line = finish(jobs[0]); blur = finish(jobs[1]); scene = finish(jobs[2]); tone = finish(jobs[3]);
      ok = !dead;
      return ok;
    }
    function data(arr) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, P, rows.length, 0, gl.RGBA, gl.FLOAT, arr);
      ["MIN_FILTER", "MAG_FILTER"].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl.NEAREST); });
      ["WRAP_S", "WRAP_T"].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl.CLAMP_TO_EDGE); });
      return t;
    }
    var pos = new Float32Array(P * rows.length * 4), col = new Float32Array(P * rows.length * 4);
    rows.forEach(function (r, i) { pos.set(r.pos, i * P * 4); col.set(r.col, i * P * 4); });
    var tp = data(pos), tc = data(col);
    function target(w, h) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      ["MIN_FILTER", "MAG_FILTER"].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl.LINEAR); });
      ["WRAP_S", "WRAP_T"].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl.CLAMP_TO_EDGE); });
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t: t, f: f, w: w, h: h, free: function () { gl.deleteTexture(t); gl.deleteFramebuffer(f); } };
    }
    var W = 0, H = 0, q = 1, R = {}, avg = 16;
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); dead = true; });
    function fit() {
      var d = Math.min(devicePixelRatio || 1, 1.3) * q, w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
      var cap = Math.sqrt(2.0e6 / (w * d * h * d)); if (cap < 1) d *= cap;
      W = Math.max(2, Math.round(w * d)); H = Math.max(2, Math.round(h * d));
      cv.width = W; cv.height = H;
      Object.keys(R).forEach(function (k) { R[k].free(); });
      R = { hdr: target(W, H), half: target(W >> 1, H >> 1), a: target(W >> 2, H >> 2), b: target(W >> 2, H >> 2), c: target(W >> 4, H >> 4), d: target(W >> 4, H >> 4), e: target(W >> 3, H >> 3), g: target(W >> 3, H >> 3) };
    }
    fit();
    function bind(t, unit, loc) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); }
    function to(r) { gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.f : null); gl.viewport(0, 0, r ? r.w : W, r ? r.h : H); }
    function lines(s, w, h, wd) {
      var u = line.u; gl.useProgram(line.p); bind(tp, 0, u.S); bind(tc, 1, u.C);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform1f(u.T, s.t); gl.uniform1f(u.AS, w / h); gl.uniform2f(u.RES, w, h); gl.uniform1f(u.FL, s.flow);
      gl.uniform3f(u.CM, s.yaw, s.pitch, 0);
      if (s.main > 0.002) {
        gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 0); gl.uniform1f(u.M, 0); gl.uniform1f(u.K0, 1); gl.uniform1f(u.WD, wd * 0.8); gl.uniform1f(u.AMP, 1); gl.uniform1f(u.GA, s.main);
        gl.uniform4f(u.PL, 0, s.hor * 2 - 1, 1, 0); gl.uniform3f(u.CM, 0, 0, 0);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, P * 2, 7);
        gl.uniform3f(u.CM, s.yaw, s.pitch, 0);
      }
      if (s.gain > 0.002) {
        gl.uniform1i(u.A, s.a); gl.uniform1i(u.B, s.b); gl.uniform1f(u.M, s.m); gl.uniform1f(u.K0, 3); gl.uniform1f(u.WD, wd); gl.uniform1f(u.AMP, s.amp); gl.uniform1f(u.GA, s.gain);
        gl.uniform4f(u.PL, s.x, s.y, s.scale, 0);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, P * 2, s.strands || 40);
      }
      gl.disable(gl.BLEND);
    }
    function pass(src, dst, dx, dy) { to(dst); gl.useProgram(blur.p); bind(src.t, 0, blur.u.X); gl.uniform2f(blur.u.D, dx / src.w, dy / src.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    return {
      fit: fit,
      ready: ready,
      pace: function (ms) { if (ms > 200) return; avg += (ms - avg) * 0.05; if (avg > 20.5 && q > 0.45) { q *= 0.8; avg = 15; fit(); } },
      quality: function () { return [W, H, q]; },
      draw: function (s) {
        if (dead || !ready()) return false;
        var wd = H / 900 * 1.25;
        to(R.half); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); lines(s, R.half.w, R.half.h, wd * 0.62);
        pass(R.half, R.a, 1, 0); pass(R.a, R.b, 0, 1); pass(R.b, R.c, 2, 0); pass(R.c, R.d, 0, 1.6); pass(R.d, R.c, 2.2, 0); pass(R.c, R.d, 0, 2.2); pass(R.d, R.e, 0.9, 0); pass(R.e, R.g, 0, 1.8);
        to(R.hdr); gl.useProgram(scene.p); var u = scene.u;
        bind(R.half.t, 0, u.L); bind(R.b.t, 1, u.G); bind(R.g.t, 2, u.G2);
        gl.uniform2f(u.RES, W, H); gl.uniform1f(u.T, s.t); gl.uniform1f(u.HY, s.hor); gl.uniform1f(u.WA, s.water); gl.uniform1f(u.ST, s.stars); gl.uniform1f(u.SK, s.sky); gl.uniform1f(u.VG, 0.75); gl.uniform3fv(u.TN, s.tint);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        lines(s, W, H, wd);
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
    var segs = [], tot = 0;
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], gap = b[2] === "gap", l = gap ? 0.0001 : Math.hypot(b[0] - a[0], b[1] - a[1]) * (b[4] || 1); segs.push([a, b, tot, l]); tot += l; }
    return shape(function (t) {
      var d = t * tot, s = segs[segs.length - 1];
      for (var i = 0; i < segs.length; i++) if (d <= segs[i][2] + segs[i][3]) { s = segs[i]; break; }
      var k = cl((d - s[2]) / s[3]), c = (s[1][3] || opt.color || WHITE);
      var h = 0.5 / (P - 1) * tot, cut = segs.some(function (q) { return q[1][2] === "gap" && Math.abs(q[2] - d) < h * 2; });
      return [s[0][0] + (s[1][0] - s[0][0]) * k, s[0][1] + (s[1][1] - s[0][1]) * k, 0, opt.spread === undefined ? 0.012 : opt.spread, c, cut ? 0 : opt.gain === undefined ? 1 : opt.gain];
    });
  }
  function bez(a, b, c, d, n, col) { var o = []; for (var i = 1; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1], 0, col]); } return o; }
  function circ(x, y, r, n, col, from) { var o = []; for (var i = 0; i <= n; i++) { var a = (from || 0) + i / n * Math.PI * 2; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 0, col]); } return o; }
  function gap(p) { var q = p.slice(); q[2] = "gap"; return q; }
  function poly() { var o = []; Array.prototype.forEach.call(arguments, function (a) { a.forEach(function (p, i) { o.push(i === 0 && o.length ? gap(p) : p); }); }); return o; }

  window.pyShapes = { shape: shape, path: path, bez: bez, circ: circ, poly: poly, gap: gap, ss: ss, mix: mix, cl: cl, C: { WHITE: WHITE, SKY: SKY, CORAL: CORAL, GREEN: GREEN, RED: RED, AMBER: AMBER, VIOLET: VIOLET } };
})();
