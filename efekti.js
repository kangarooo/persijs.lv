/* Sniegs no simboliem (kā terminālī), kas sakrājas uz malām un ko notrauš ar peli,
   un komiksa efekti. Bez bibliotēkām. */
(function () {
  'use strict';
  var root = document.documentElement, mazak = matchMedia('(prefers-reduced-motion:reduce)');
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- Sniegs ---------- */
  var kanva = $('#sniegs'), c = kanva.getContext('2d'), poga = $('#sniega-poga');
  var ZIMES = ['*', '·', '✻', '✽', '+', '.', '✶', '*'];
  var S = 4;                                   // kupenas kolonnas platums px
  var W = 0, H = 0, D = 1, parslas = [], putekli = [], malas = [], gulta = null;
  var ieslegts = false, kadrs = 0, pedejais = 0, vejs = 0;
  var pele = { x: -999, y: -999 };

  // Kur krājas: [selektors, kreisā mala, labā mala, augša (daļas no elementa), max augstums]
  var VIETAS = [
    ['.skatuve', 0, 1, 0, 26], ['.aina', .243, .43, .352, 22], ['.aina', .572, .757, .352, 22],
    ['.vadiba button', 0, 1, 0, 15], ['.temas label', 0, 1, 0, 15],
    ['.stasts', 0, 1, 0, 20], ['.strips .kadrs', 0, 1, 0, 26], ['.kanals', 0, 1, 0, 16], ['.loto', 0, 1, 0, 8], ['.joks', 0, 1, 0, 14], ['.lapina', 0, 1, 0, 22], ['.olu-bilde', 0, 1, 0, 22]
  ];
  function izmers() {
    D = Math.min(2, devicePixelRatio || 1); W = root.clientWidth; H = innerHeight;
    kanva.width = W * D; kanva.height = H * D; kanva.style.width = W + 'px'; kanva.style.height = H + 'px';
    var n = Math.ceil(W / S) + 1, veca = gulta;
    gulta = { h: new Float32Array(n), max: W < 760 ? 36 : 54, x: 0, y: H, w: W };
    if (veca) for (var i = 0; i < n; i++) gulta.h[i] = veca.h[Math.min(i, veca.h.length - 1)];
    savac();
    var vajag = Math.round(Math.min(170, W * H / 7600));
    while (parslas.length < vajag) parslas.push(jauna(true));
    parslas.length = vajag;
  }
  function savac() {
    var vecas = malas; malas = [];
    VIETAS.forEach(function (v, k) {
      document.querySelectorAll(v[0]).forEach(function (el, j) {
        var r = el.getBoundingClientRect(), w = r.width * (v[2] - v[1]), n = Math.max(2, Math.ceil(w / S) + 1), id = k + ':' + j;
        var veca = vecas.find(function (m) { return m.id === id && m.h.length === n; });
        malas.push({ id: id, h: veca ? veca.h : new Float32Array(n), max: v[4], w: w,
          x: r.left + scrollX + r.width * v[1], dy: r.top + scrollY + r.height * v[3], y: 0 });
      });
    });
  }
  function jauna(visur) {
    var z = Math.random();                     // dziļums: tuvās lielākas un ātrākas
    return { x: Math.random() * W, y: visur ? Math.random() * H : -20, z: z, r: 11 + z * 15,
      v: 38 + z * 85, f: Math.random() * 7, zime: ZIMES[Math.random() * ZIMES.length | 0], vx: 0 };
  }
  function uzkrit(m, x, cik) {
    var i = Math.round((x - m.x) / S), n = m.h.length;
    for (var k = -3; k <= 3; k++) {
      var j = i + k; if (j < 0 || j >= n) continue;
      m.h[j] = Math.min(m.max * (.86 + .14 * Math.sin(j * .19)), m.h[j] + cik * (1 - Math.abs(k) / 4));
    }
  }
  function nogruva(m) {                        // stāvas malas noslīd
    var h = m.h, n = h.length;
    for (var i = 1; i < n; i++) {
      var d = h[i] - h[i - 1];
      if (d > 3) { d = (d - 3) * .25; h[i] -= d; h[i - 1] += d; } else if (d < -3) { d = (-d - 3) * .25; h[i] += d; h[i - 1] -= d; }
    }
    if (m !== gulta) { h[0] *= .97; h[n - 1] *= .97; }
  }
  function putinat(x, y, vx, vy) {
    if (putekli.length > 260) return;
    putekli.push({ x: x, y: y, vx: vx * .35 + (Math.random() - .5) * 130, vy: Math.min(0, vy * .3) - 40 - Math.random() * 130,
      t: .5 + Math.random() * .5, zime: ZIMES[Math.random() * ZIMES.length | 0] });
  }
  function notrauc(x, y, vx, vy) {
    if (!ieslegts) return;
    var R = 46;
    malas.concat(gulta).forEach(function (m) {
      if (x < m.x - R || x > m.x + m.w + R || y > m.y + 26 || y < m.y - m.max - R) return;
      var a = Math.max(0, Math.floor((x - R - m.x) / S)), b = Math.min(m.h.length - 1, Math.ceil((x + R - m.x) / S));
      for (var i = a; i <= b; i++) {
        var px = m.x + i * S, dx = (px - x) / R, griez = Math.max(0, m.y - y - R * Math.sqrt(Math.max(0, 1 - dx * dx)));
        if (m.h[i] > griez && Math.abs(dx) < 1) {
          var nost = m.h[i] - griez; m.h[i] = griez;
          if (nost > 2 && Math.random() < .35) putinat(px, m.y - griez - nost / 2, vx, vy);
        }
      }
    });
    parslas.forEach(function (p) {              // krītošās pārslas aizlido no kursora
      var dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy;
      if (d < 6400) { p.vx += vx * .12 + dx * 1.2; p.y += dy * .05; }
    });
  }
  function kupena(m) {
    var h = m.h, n = h.length, y = m.y, i, ir = false;
    if (y < -10 || y - m.max > H + 5) return;
    for (i = 0; i < n; i++) if (h[i] > .8) { ir = true; break; }
    if (!ir) return;
    var X = function (i) { return Math.min(m.x + i * S, m.x + m.w); };
    c.beginPath(); c.moveTo(m.x, y + 2);
    for (i = 0; i < n; i++) c.lineTo(X(i), y - h[i]);
    c.lineTo(m.x + m.w, y + 2); c.closePath(); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); var velk = false;
    for (i = 0; i < n; i++) {
      if (h[i] > .8) { velk ? c.lineTo(X(i), y - h[i]) : c.moveTo(X(i), y - h[i]); velk = true; } else velk = false;
    }
    c.strokeStyle = '#000'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = '#7fb4cf'; c.font = '12px ui-monospace,Menlo,Consolas,monospace';
    for (i = 3; i < n; i += 5) for (var k = 0; k * 13 + 9 < h[i] - 4; k++) c.fillText(ZIMES[(i * 7 + k * 3) % ZIMES.length], X(i) + (k % 2) * 7, y - 5 - k * 13);
  }
  function solis(t) {
    if (!ieslegts) return;
    kadrs = requestAnimationFrame(solis);
    var dt = Math.min(.05, (t - pedejais) / 1000 || 0); pedejais = t;
    vejs = Math.sin(t / 5200) * 16;
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    malas.forEach(function (m) { m.y = m.dy - scrollY; });
    gulta.y = H;
    var redzamas = malas.filter(function (m) { return m.y > 0 && m.y < H + 30; }).concat(gulta);

    c.textAlign = 'center'; c.textBaseline = 'middle';
    parslas.forEach(function (p, i) {
      var ny = p.y + p.v * dt; p.x += (vejs * (.4 + p.z) + Math.sin(t / 900 + p.f) * 14 + p.vx) * dt; p.vx *= .95;
      if (p.x < -20) p.x = W + 15; else if (p.x > W + 20) p.x = -15;
      for (var k = 0; k < redzamas.length; k++) {
        var m = redzamas[k]; if (p.x < m.x || p.x > m.x + m.w) continue;
        var vieta = m.y - m.h[Math.min(m.h.length - 1, Math.round((p.x - m.x) / S))];
        if (p.y <= vieta + 1 && ny > vieta && (m === gulta || (p.f * 10 | 0) % 2 === 0)) { uzkrit(m, p.x, 3 + p.z * 4); parslas[i] = p = jauna(false); ny = p.y; break; }
      }
      p.y = ny; if (p.y > H + 20) parslas[i] = jauna(false);
      c.font = '700 ' + p.r + 'px ui-monospace,Menlo,Consolas,monospace';
      c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(p.zime, p.x, p.y);
      c.fillStyle = '#fff'; c.fillText(p.zime, p.x, p.y);
    });
    malas.concat(gulta).forEach(function (m) { nogruva(m); });
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; malas.concat(gulta).forEach(kupena);
    c.textAlign = 'center'; c.font = '700 16px ui-monospace,Menlo,Consolas,monospace';
    putekli = putekli.filter(function (p) {
      p.t -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t <= 0) return false;
      c.globalAlpha = Math.min(1, p.t * 3); c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(p.zime, p.x, p.y); c.fillStyle = '#fff'; c.fillText(p.zime, p.x, p.y); c.globalAlpha = 1; return true;
    });
    // video un tā vadība vienmēr paliek brīvi no sniega
    var v = $('.video,.rezultats'); if (v) { var r = v.getBoundingClientRect(); c.clearRect(r.left, r.top, r.width, r.height); }
  }
  function sniegs(ir, saglabat) {
    ieslegts = ir; cancelAnimationFrame(kadrs); poga.textContent = ir ? 'Izslēgt sniegu' : 'Ieslēgt sniegu';
    if (ir) { izmers(); pedejais = performance.now(); kadrs = requestAnimationFrame(solis); }
    else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, kanva.width, kanva.height); malas = []; gulta = null; }
    if (saglabat) try { localStorage.setItem('sniegs', ir ? '1' : '0'); } catch (e) {}
  }
  poga.onclick = function () { sniegs(!ieslegts, true); };
  function kustas(x, y) {
    if (pele.x > -900) {
      var dx = x - pele.x, dy = y - pele.y, n = Math.min(12, Math.ceil(Math.hypot(dx, dy) / 20) || 1);
      for (var i = 1; i <= n; i++) notrauc(pele.x + dx * i / n, pele.y + dy * i / n, dx * 8, dy * 8);
    }
    pele.x = x; pele.y = y;
  }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') kustas(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchstart', function (e) { pele.x = e.touches[0].clientX; pele.y = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', function (e) { kustas(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  document.addEventListener('mouseleave', function () { pele.x = -999; });
  addEventListener('resize', function () { if (ieslegts) izmers(); });
  new ResizeObserver(function () { if (ieslegts) savac(); }).observe(document.body);
  new MutationObserver(function () { if (ieslegts) savac(); }).observe($('#saraksts') || document.createElement('i'), { childList: true });

  var glabats = null; try { glabats = localStorage.getItem('sniegs'); } catch (e) {}
  sniegs(glabats ? glabats === '1' : !mazak.matches, false);

  /* ---------- Komiksa efekti ---------- */
  if (mazak.matches) return;

  // Punktiņi ap kursoru piepūšas, vārds viegli seko pelei
  var gaida = false;
  addEventListener('pointermove', function (e) {
    if (gaida) return; gaida = true;
    requestAnimationFrame(function () {
      gaida = false;
      root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px');
      root.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); root.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
    });
  }, { passive: true });

  // Virsraksta burti atsperas prom no peles un salecas atpakaļ
  var h1 = $('h1'), burti = [], kustiba = 0, px = -9999, py = -9999;
  if (h1) {
    h1.setAttribute('aria-label', h1.textContent.trim().replace(/\s+/g, ' '));
    h1.querySelectorAll('span').forEach(function (v) {
      v.setAttribute('aria-hidden', 'true');
      var t = v.textContent; v.textContent = '';
      t.split('').forEach(function (z) { var b = document.createElement('i'); b.textContent = z === ' ' ? '\u00a0' : z; v.append(b); burti.push({ el: b, x: 0, y: 0, r: 0, s: 0, vx: 0, vy: 0, vr: 0, vs: 0, p: Math.random() < .5 ? -1 : 1 }); });
    });
    var meri = function () {                 // burtu miera vietas lapā
      burti.forEach(function (b) { b.el.style.transform = ''; });
      burti.forEach(function (b) { var r = b.el.getBoundingClientRect(); b.cx = r.left + scrollX + r.width / 2; b.cy = r.top + scrollY + r.height / 2; b.h = r.height; });
    };
    var burtuSolis = function () {
      var dzivs = false;
      burti.forEach(function (b) {
        var dx = b.cx - scrollX - px, dy = b.cy - scrollY - py, d = Math.hypot(dx, dy) || 1, R = b.h * 1.15, f = Math.max(0, 1 - d / R);
        var mx = dx / d * f * b.h * .15, my = dy / d * f * b.h * .3 - f * b.h * .22, mr = f * 20 * (dx < 0 ? -1 : 1), ms = f * .3;
        b.vx = (b.vx + (mx - b.x) * .16) * .8; b.vy = (b.vy + (my - b.y) * .16) * .8; b.vr = (b.vr + (mr - b.r) * .16) * .82; b.vs = (b.vs + (ms - b.s) * .16) * .8;
        b.x += b.vx; b.y += b.vy; b.r += b.vr; b.s += b.vs;
        if (f || Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.r) + Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) > .08) dzivs = true;
        else b.x = b.y = b.r = b.s = 0;
        b.el.style.transform = b.x || b.y || b.r || b.s ? 'translate(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px) rotate(' + b.r.toFixed(2) + 'deg) scale(' + (1 + b.s).toFixed(3) + ')' : '';
      });
      kustiba = dzivs ? requestAnimationFrame(burtuSolis) : 0;
    };
    var skar = function (x, y) {
      px = x; py = y; if (kustiba) return;
      meri(); if (burti.some(function (b) { return Math.hypot(b.cx - scrollX - x, b.cy - scrollY - y) < b.h * 1.15; })) kustiba = requestAnimationFrame(burtuSolis);
    };
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') skar(e.clientX, e.clientY); }, { passive: true });
    addEventListener('touchstart', function (e) { skar(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    addEventListener('touchmove', function (e) { skar(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    addEventListener('touchend', function () { px = py = -9999; }, { passive: true });
    document.addEventListener('mouseleave', function () { px = py = -9999; });
  }

  // Klikšķis: uz pogām pēc kārtas viens vārds no POGAS, citur parastie komiksa vārdi
  var VARDI = ['Bums!', 'Oho!', 'Blīkš!', 'Krakš!', 'Švirkt!', 'Bladāc!'], POGAS = ['No', 'woman', 'no', 'cry'], nr = 0, pr = 0;
  function spradziens(x, y, vards, klase) {
    var b = document.createElement('div'); b.className = 'bums' + (klase ? ' ' + klase : ''); b.setAttribute('aria-hidden', 'true');
    b.style.left = Math.max(90, Math.min(root.clientWidth - 90, x)) + 'px'; b.style.top = Math.max(80, y) + 'px';
    var s = document.createElement('span'); s.textContent = vards; b.append(s);
    (document.querySelector('dialog[open]') || document.body).append(b); setTimeout(function () { b.remove(); }, 750);
  }
  document.addEventListener('click', function (e) {
    if (!e.detail || !e.clientX || e.target.closest('input,select,.video,.ripo:not(.zakvieta)')) return;
    if (e.target.closest('button,a,label')) spradziens(e.clientX, e.clientY, POGAS[pr++ % POGAS.length], 'pogas');
    else spradziens(e.clientX, e.clientY, VARDI[nr++ % VARDI.length]);
  });

  // Jauns stāsts: ekrāns nodreb un no ekrāna malas nobirst sniegs
  new MutationObserver(function () {
    var a = $('.skatuve'); a.classList.remove('dreb'); void a.offsetWidth; a.classList.add('dreb');
    malas.forEach(function (m) {
      if (m.id.charAt(0) !== '1' && m.id.charAt(0) !== '2') return;
      for (var i = 0; i < m.h.length; i++) { if (m.h[i] > 3 && i % 3 === 0) putinat(m.x + i * S, m.y - m.h[i], 0, -200); m.h[i] = 0; }
    });
  }).observe($('#josla') || document.createElement('i'), { childList: true, characterData: true, subtree: true });
})();
