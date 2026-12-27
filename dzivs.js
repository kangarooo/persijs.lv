/* Atdzīvina zīmējumus: abas bildes zīmē WebGL un viegli deformē galvu, acis, plecus, rokas un īkšķus.
   Ekrāna laukums nekustas, lai video paliek savā vietā. Bez WebGL paliek parastās bildes. */
(function () {
  'use strict';
  var aina = document.querySelector('.aina'), m = aina && aina.querySelector('.varonis.m'), r = aina && aina.querySelector('.varonis.r');
  if (!r || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var k = document.createElement('canvas'), gl = k.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  k.className = 'dzivs'; k.setAttribute('aria-hidden', 'true'); k.style.opacity = 0; r.after(k);

  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float t,kura,pop,mirk;uniform vec2 pele,atkl;',
    'float g(vec2 p,vec2 c,float r){vec2 d=(p-c)/r;return exp(-dot(d,d));}',
    'vec2 rot(vec2 p,vec2 c,float a){p-=c;float s=sin(a),q=cos(a);return vec2(q*p.x-s*p.y,s*p.x+q*p.y)+c;}',
    // izspiež muskuli uz āru no centra
    'vec2 izsp(vec2 p,vec2 c,float R,float s){float w=g(p,c,R);return p-(p-c)*w*s;}',
    'vec3 aina(vec2 p,float o){',                 // o=0 muskuļotais, o=1 omulīgais
    ' vec2 p0=p;float sp=p.x<688.?-1.:1.;vec2 s=vec2(abs(p.x-688.),p.y);',
    // ekrāns (x 336..1040, no y 270) stāv uz vietas
    ' float tv=smoothstep(16.,0.,max(s.x-354.,264.-p.y));',
    // galva: šūpojas un skatās līdzi pelei, balsts pie bārdas gala
    ' float hm=1.-smoothstep(.84,1.62,length((p-vec2(688.,138.))/vec2(mix(104.,114.,o),150.)));',
    ' float le=(sin(t*.9)*.035+sin(t*2.3)*.012+pele.x*.1)*hm;vec2 h=rot(p,vec2(688.,292.),-le);float hy=hm*smoothstep(290.,165.,p.y);h.y-=(-4.*sin(t*1.7)+pele.y*9.-pop*9.)*hy;h.x-=pele.x*5.*hy;h.x-=(pele.x*11.+sin(t*.7)*3.)*(1.-hm)*(1.-smoothstep(470.,640.,s.x))*smoothstep(760.,560.,p.y);',
    // elpošana: pleci ceļas
    ' float el=sin(t*mix(1.7,1.25,o));',
    ' h.y+=(g(s,vec2(300.,205.),130.)+g(s,vec2(150.,190.),70.)*.6)*(el*mix(8.,11.,o)+pop*8.-pele.x*sp*7.)*(1.-hm);',
    ' p=h;s=vec2(abs(p.x-688.),p.y);',
    // muskuļotais: bicepss un apakšdelms sasprindzinās pārmaiņus; omulīgais: džemperis viļņojas
    ' float f=pow(max(0.,sin(t*1.1+(sp>0.?3.14:0.))),3.);float tuvu=clamp(1.-length(vec2(pele.x*688.-sp*470.,pele.y*384.+20.))/420.,0.,1.);',
    ' f=max(max(f*.85,tuvu),pop);',
    ' vec2 q=vec2(s.x,p.y);',
    ' if(o<.5){q=izsp(q,vec2(440.,325.),88.,.33*f);q=izsp(q,vec2(545.,425.),74.,.25*f);q.y+=f*9.*g(q,vec2(500.,390.),120.);}',
    ' else{float w=g(q,vec2(500.,430.),150.);q.x+=sin(t*2.1+p.y*.03)*10.*w;q.y+=cos(t*1.9+s.x*.02)*6.*w;q=izsp(q,vec2(470.,400.),130.,.12*el+.2*pop);}',
    // īkšķi pamāj
    ' float ik=g(q,vec2(370.,420.),26.);q.y+=(max(0.,sin(t*2.3+sp))*8.+pop*9.)*ik;',
    ' q.x-=0.;p=vec2(688.+sp*q.x,q.y);',
    // fons: stari un egles viegli viļņojas, tālumā stiprāk
    ' float malas=smoothstep(520.,688.,s.x)*(1.-smoothstep(560.,700.,p.y));p.x+=sin(t*.8+p.y*.02)*5.*malas-pele.x*12.*malas;',
    ' p=mix(p,p0,tv);',
    // acis: zīlītes seko pelei, plakstiņi mirkšķina, uzacis paceļas
    ' float ex=mix(33.,38.,o);vec2 c=vec2(688.+sp*ex-(o<.5?1.:2.),153.);vec2 e=p-c;float ac=smoothstep(1.25,.75,length(e/vec2(17.,8.)));',
    ' float zi=smoothstep(1.3,.5,length(e/vec2(11.,6.)));p.x-=pele.x*4.6*zi;p.y-=pele.y*1.8*zi;',
    ' p.y=mix(p.y,c.y+(p.y-c.y)*(1.+mirk*5.),ac);',
    ' p.y+=(pop*5.+max(0.,sin(t*.5)-.8)*14.)*g(p0,vec2(688.+sp*ex,135.),13.);',
    ' vec2 u=clamp(p/vec2(1376.,768.),.001,.999);return o<.5?texture2D(A,u).rgb:texture2D(B,u).rgb;}',
    'void main(){vec2 p=v*vec2(1376.,768.);float d=length(p-vec2(688.,140.));',
    ' float o=d<atkl.x?kura:1.-kura;gl_FragColor=vec4(aina(p,o),1.);}'
  ].join('\n');
  function sh(tips, src) { var s = gl.createShader(tips); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) { k.remove(); return; }
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['A', 'B', 't', 'kura', 'pop', 'mirk', 'pele', 'atkl'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });

  function tekstura(n, bilde) {
    gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bilde);
  }
  function gatava(b) { return b.complete && b.naturalWidth ? Promise.resolve() : new Promise(function (ja, ne) { b.addEventListener('load', ja); b.addEventListener('error', ne); }); }

  var root = document.documentElement, tema = root.dataset.tema === 'resnais' ? 1 : 0, maina = -9999;
  var mx = 0, my = 0, px = 0, py = 0, pop = 0, mirk = 0, mirkNakam = 2500, redzams = true, raf = 0, merogs = 1, ieprieks = 0, summa = 0, skaits = 0;
  function izmers() { var w = Math.min(1600, Math.round(k.clientWidth * Math.min(1.5, devicePixelRatio || 1) * merogs)), h = Math.round(w * 768 / 1376); if (w && k.width !== w) { k.width = w; k.height = h; gl.viewport(0, 0, w, h); } }
  function zime(ms) {
    raf = redzams && !document.hidden ? requestAnimationFrame(zime) : 0;
    // lēnā datorā vispirms samazina izšķirtspēju, tad atgriež parasto bildi
    var dt = ms - ieprieks; ieprieks = ms;
    if (dt > 0 && dt < 400) { summa += dt; if (++skaits === 80) { if (summa / skaits > 48) { if (merogs === 1) { merogs = .6; izmers(); } else { cancelAnimationFrame(raf); raf = 0; redzams = false; k.remove(); return; } } summa = skaits = 0; } }
    // bez peles vai pirksta viņš pēc brīža pats skatās apkārt
    if (ms - pedejaKustiba > (skarams ? 1400 : 5000)) { var tt = ms / 1000; var j = skarams ? 1.35 : 1; mx = (Math.sin(tt * .7) * .75 + Math.sin(tt * 1.6) * .3) * j; my = Math.sin(tt * .95 + 1) * .65 * j; if (ms > popNakam) { pop = .8; popNakam = ms + 5000 + Math.random() * 6000; } }
    px += (mx - px) * .09; py += (my - py) * .09; pop *= .94;
    if (ms > mirkNakam) { var f = (ms - mirkNakam) / 190; mirk = f < 1 ? Math.sin(f * Math.PI) : 0; if (f >= 1) mirkNakam = ms + (Math.random() < .2 ? 160 : 2200 + Math.random() * 3800); }
    gl.uniform1f(U.t, ms / 1000 % 3600); gl.uniform1f(U.kura, tema); gl.uniform1f(U.pop, pop); gl.uniform1f(U.mirk, mirk); gl.uniform2f(U.pele, px, py);
    var x = Math.min(1, (ms - maina) / 600); gl.uniform2f(U.atkl, x >= 1 ? 1e5 : (1 - Math.pow(1 - x, 3)) * 960, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function sak() { if (!raf && redzams && !document.hidden) raf = requestAnimationFrame(zime); }

  Promise.all([gatava(m), gatava(r)]).then(function () {
    tekstura(0, m); tekstura(1, r); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
    izmers(); new ResizeObserver(izmers).observe(k); zime(performance.now()); k.style.opacity = 1;
  }).catch(function () { cancelAnimationFrame(raf); k.remove(); });       // piemēram, lapa atvērta tieši no mapes

  var skarams = matchMedia('(hover:none)').matches, pedejaKustiba = -1e5, popNakam = 6000;
  function skaties(cx, cy) { var b = aina.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (cx - b.left - b.width / 2) / (b.width / 2))); my = Math.max(-1, Math.min(1, (cy - b.top - b.height * .2) / (b.height * .8))); pedejaKustiba = performance.now(); }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') skaties(e.clientX, e.clientY); }, { passive: true });
  ['touchstart', 'touchmove'].forEach(function (n) { addEventListener(n, function (e) { skaties(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true }); });
  if (skarams) {
    var vecaisY = scrollY; addEventListener('scroll', function () { py = Math.max(-1.3, Math.min(1.3, py + (scrollY - vecaisY) * .02)); vecaisY = scrollY; }, { passive: true });
    // sasvēršana strādā, kur pārlūks to dod bez atļaujas (Android)
    var g0 = null, b0 = null; addEventListener('deviceorientation', function (e) {
      if (e.gamma === null || e.beta === null) return; if (g0 === null) { g0 = e.gamma; b0 = e.beta; }
      var gx = e.gamma - g0, gy = e.beta - b0; g0 += gx * .01; b0 += gy * .01;
      if (Math.abs(gx) + Math.abs(gy) > 4) { mx = Math.max(-1, Math.min(1, gx / 18)); my = Math.max(-1, Math.min(1, gy / 18)); pedejaKustiba = performance.now(); }
    }, { passive: true });
  }
  document.addEventListener('mouseleave', function () { mx = my = 0; pedejaKustiba = performance.now() - 3000; });
  document.addEventListener('click', function (e) { if (!e.target.closest('dialog')) pop = 1; });
  new MutationObserver(function () { var n = root.dataset.tema === 'resnais' ? 1 : 0; if (n !== tema) { tema = n; maina = performance.now(); pop = 1; } }).observe(root, { attributes: true, attributeFilter: ['data-tema'] });
  new IntersectionObserver(function (z) { redzams = z[0].isIntersecting; sak(); }).observe(aina);
  document.addEventListener('visibilitychange', sak);
  k.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); k.remove(); });
})();
