/* Olas un zaķi: bildes joki un olu taimeris */
(function () {
  'use strict';
  function skan(k) { if (window.SKANA) SKANA(k); }
  var $ = function (i) { return document.getElementById(i); }, olas = 0, zaki = 2, mierigi = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var OLA = document.querySelector('.skaititaji svg').outerHTML, KRASAS = [['#f0c496', '#d49a66'], ['#fbeee4', '#dcc6b6'], ['#cfe3b8', '#a3bd8c'], ['#e08a50', '#b8622e'], ['#f3dca6', '#d0ae6c']];
  function olaSvg() { var k = KRASAS[Math.floor(Math.random() * 5)], f = 'M30 3C43 3 57 30 57 47a27 27 0 0 1-54 0C3 30 17 3 30 3z'; return '<svg viewBox="0 0 60 76"><path d="' + f + '" fill="' + k[0] + '"/><path d="M55 38C52 58 36 66 8 60a27 27 0 0 0 49-13q0-5-2-9z" fill="' + k[1] + '"/><path d="' + f + '" fill="none" stroke="#000" stroke-width="4.5"/><ellipse cx="21" cy="24" rx="5" ry="9" transform="rotate(24 21 24)" fill="#fff" opacity=".75"/></svg>'; }
  var ZAKIS = '<svg viewBox="0 0 90 100"><path d="M28 48Q12 6 28 6t14 38M60 48Q78 6 62 6T48 44" fill="KR" stroke="#000" stroke-width="5" stroke-linejoin="round"/><ellipse cx="45" cy="66" rx="30" ry="28" fill="KR" stroke="#000" stroke-width="5"/><circle cx="34" cy="60" r="4"/><circle cx="56" cy="60" r="4"/><path d="M40 70h10l-5 6z" fill="#e58ab0" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M45 76v6M20 72h-14M70 72h14" stroke="#000" stroke-width="3" stroke-linecap="round"/></svg>';
  var ZK = ['#b9b2aa', '#fff', '#8a6a4f', '#4a4a52'];
  function met(html, no, lidz, y, klase) {
    if (mierigi || $('krit').children.length > 40) return;
    var d = document.createElement('div'); d.className = klase; d.innerHTML = html; d.style.left = no + Math.random() * (lidz - no) + '%'; d.style.top = y + '%'; d.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px');
    $('krit').append(d); setTimeout(function () { d.remove(); }, 1500);
  }
  /* Ripināmās olas: stumj ar peli, paķer un met, liek grozā */
  var lauks = document.querySelector('.skatuve'), bilde = document.querySelector('.panorama'), O = [], pele = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 }, tur = null, raf = 0, pag = 0, groza = 0, G = [], Z = [], M = 1900, modina = 0;
  function izm() { var b = bilde.getBoundingClientRect(), l = lauks.getBoundingClientRect(); return { x: b.left - l.left - lauks.clientLeft, y: b.top - l.top - lauks.clientTop, w: b.width, h: b.height, W: lauks.clientWidth, H: lauks.clientHeight }; }
  function jaunaOla(x, y, vx, vy) {
    if (O.length >= 36) { var v = O.shift(); v.el.remove(); }
    var d = document.createElement('div'), g = izm(), a = Math.max(12, g.w * .0155) * (.9 + Math.random() * .25);
    d.className = 'ripo'; d.innerHTML = olaSvg(); d.style.width = a * 2 + 'px'; lauks.append(d);
    var o = { el: d, x: x, y: y, vx: vx, vy: vy, th: Math.random() * 6, w: vx / a, a: a, b: a * 1.27, z: Math.random() * .1 };
    d.addEventListener('pointerdown', function (e) { nem(e, o, 'ola'); });
    O.push(o); sak(); return o;
  }
  function px(e) { return e.clientX - lauks.getBoundingClientRect().left - lauks.clientLeft; }
  function py(e) { return e.clientY - lauks.getBoundingClientRect().top - lauks.clientTop; }
  function zeme(o, g) { return g.H - g.h * (.03 + o.z); }                        // katrai olai mazliet savs dziļums zālē
  function pusaugst(o) { var s = Math.sin(o.th), c = Math.cos(o.th); return Math.sqrt(o.a * o.a * s * s + o.b * o.b * c * c); }
  function saki(t) { $('ola-teksts').textContent = t; }
  function skaits() { $('groza-sk').textContent = groza; }

  /* Grozs: tumšā apakša, olas, priekšējā mala ar rokturi. Mērvienība ir bildes punkts (1900 platumā) */
  var trauks = document.createElement('div'); trauks.className = 'grozs-kaste'; trauks.setAttribute('aria-hidden', 'true');
  trauks.innerHTML = '<img src="img/grozs-apaksa.webp" alt=""><div></div><img src="img/grozs-prieksa.webp" alt="">'; lauks.append(trauks);
  var CX = 208, CY = 157, RX = 141, RY = 41, RO = 28;
  function grozaOla(x, y) {
    if (G.length >= 24) G.shift().el.remove();
    var d = document.createElement('div'); d.className = 'ripo grozola'; d.innerHTML = olaSvg(); trauks.children[1].append(d);
    var o = { el: d, x: x, y: y, vx: 0, vy: 0, lec: 0, vl: 0, th: Math.random() * 6.3, w: 0 };
    d.addEventListener('pointerdown', function (e) { nem(e, o, 'groza'); });
    G.push(o); modina = performance.now(); return o;
  }
  function groz(o) {
    var g = izm(), k = M / g.w, x = (o.x - g.x) * k, y = (o.y - g.y) * k;
    if (x < 660 || x > 1045 || y < 380 || y > 640) return false;
    O.splice(O.indexOf(o), 1); var n = grozaOla(Math.max(80, Math.min(340, x - 652)), CY - 12); n.el.innerHTML = o.el.innerHTML; n.lec = 26; n.th = o.th; o.el.remove(); grud(n.x, n.y, 170); groza++; skaits(); skan('grozs');
    if (groza === 24) saki('Divi duči! Persijs ir lepns.'); if (groza === 30) saki('Trīsdesmit olas. Pankūkām pietiek visam ciemam.'); if (groza === 67) saki('66,6 olas. Viena ir mazliet ieplīsusi.');
    return true;
  }
  function grud(x, y, sp) { G.forEach(function (o) { var dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 120) * sp; o.vx += dx / d * f; o.vy += dy / d * f * .5; if (d < 70) o.vl = Math.max(o.vl, f * .9); }); modina = performance.now(); sak(); }
  function grozaSolis(dt, g, ms) {
    var k = M / g.w, mx = (pele.x - g.x) * k - 652, my = (pele.y - g.y) * k - 361, grib = false;
    if (!tur && mx > 20 && mx < 385 && my > 85 && my < 220 && ms - pele.t < 120) { modina = ms; }
    if (ms - modina > 2600) return false;
    var klus = Math.min(1, (2600 - ms + modina) / 1200);
    G.forEach(function (o) {
      if (!tur && ms - pele.t < 120) { var dx = o.x - mx, dy = o.y - my, d = Math.hypot(dx, dy) || 1; if (d < 46) { var f = (1 - d / 46); o.vx += dx / d * 1500 * f * dt + pele.vx * k * .09 * f; o.vy += dy / d * 900 * f * dt + pele.vy * k * .05 * f; } }
      o.vx = Math.max(-420, Math.min(420, o.vx)) * Math.pow(.05, dt); o.vy = Math.max(-260, Math.min(260, o.vy)) * Math.pow(.05, dt);
      o.x += o.vx * dt; o.y += o.vy * dt; o.vl -= 900 * dt; o.lec += o.vl * dt; if (o.lec < 0) { o.lec = 0; o.vl = o.vl < -60 ? -o.vl * .3 : 0; }
      o.th += (o.vx + o.vy * .4) / RO * dt;
    });
    for (var n = 0; n < 2; n++) {
      for (var i = 0; i < G.length; i++) for (var j = i + 1; j < G.length; j++) {
        var p = G[i], q = G[j], ex = q.x - p.x, ey = (q.y - p.y) * 1.25, e = Math.hypot(ex, ey) || 1, m = 48; if (e >= m) continue;
        var pr = (m - e) * .22 * klus / e; p.x -= ex * pr; q.x += ex * pr; p.y -= ey * pr * .8; q.y += ey * pr * .8; p.th -= ex * pr / RO; q.th += ex * pr / RO;
        var tv = (q.vx - p.vx) * .06; p.vx += tv; q.vx -= tv;
      }
      G.forEach(function (o) { var u = (o.x - CX) / RX, v = (o.y - CY) / RY, l = Math.hypot(u, v); if (l > 1) { o.x = CX + u / l * RX; o.y = CY + v / l * RY; o.vx *= .6; o.vy *= .6; } });
    }
    return true;
  }
  function grozaZim(g) {
    var k = g.w / M; trauks.style.transform = 'translate(' + (g.x + 652 * k) + 'px,' + (g.y + 361 * k) + 'px) scale(' + k + ')';
    G.forEach(function (o) { o.el.style.transform = 'translate(' + (o.x - 28).toFixed(1) + 'px,' + (o.y - o.lec - 35).toFixed(1) + 'px) rotate(' + o.th.toFixed(3) + 'rad)'; o.el.style.zIndex = Math.round(o.y); });
  }

  /* Zaķi: paņem no bildes, palaid, un tie lēkā */
  var ZN = ['peleks', 'bruns', 'balts', 'melns'];
  function jaunsZakis(n, x, y) {
    if (Z.length >= 9) { var v = Z[0] === tur ? Z.splice(1, 1)[0] : Z.shift(); clearTimeout(v.t); v.el.remove(); }
    var d = document.createElement('div'), g = izm(); d.className = 'ripo zakis'; d.innerHTML = '<img src="img/zakis-' + n + '.webp" alt="" draggable="false">'; lauks.append(d);
    var o = { el: d, x: x, y: y, vx: 0, vy: 0, r: 0, vr: 0, v: 1, W: Math.max(62, g.w * .104), z: .015 + Math.random() * .07, t: 0 }; o.H = o.W * .903; d.style.width = o.W + 'px';
    d.addEventListener('pointerdown', function (e) { nem(e, o, 'zakis'); });
    Z.push(o); lekt(o); return o;
  }
  function lekt(o) {
    clearTimeout(o.t); if (mierigi) return;
    o.t = setTimeout(function () { if (Z.indexOf(o) < 0) return; if (o !== tur && !document.hidden) { var g = izm(), p = o.x < g.W * .15 ? 1 : o.x > g.W * .85 ? -1 : Math.random() < .5 ? -1 : 1; lec(o, p, g); } lekt(o); }, 1300 + Math.random() * 3200);
  }
  function lec(o, p, g) { o.v = -p; o.vx = p * g.w * .16; o.vy = -g.w * .3; sak(); }
  function zakaSolis(o, dt, g) {
    var gr = g.H - g.h * o.z;
    if (o === tur) {
      o.x = Math.max(o.W * .3, Math.min(g.W - o.W * .3, pele.x)); o.y = Math.max(o.H * .8, Math.min(gr, pele.y + o.H * .72));
      o.vr += (-o.r * 90 + Math.max(-900, Math.min(900, pele.vx)) * .05) * dt; o.vr *= Math.pow(.03, dt); o.r += o.vr * dt; return true;
    }
    o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r *= Math.pow(.001, dt); o.vr = 0;
    var gaisa = o.y < gr; if (!gaisa) { o.y = gr; o.vy = 0; o.vx *= Math.pow(.0005, dt); }
    if (o.x < o.W / 2) { o.x = o.W / 2; o.vx = Math.abs(o.vx) * .4; } if (o.x > g.W - o.W / 2) { o.x = g.W - o.W / 2; o.vx = -Math.abs(o.vx) * .4; }
    if (Math.abs(o.vx) > 20) O.forEach(function (q) { if (Math.abs(q.x - o.x) < o.W * .42 && Math.abs(q.y - o.y) < o.H * .4) q.vx += (q.x < o.x ? -1 : 1) * 900 * dt; });   // zaķis paspārda olas
    return gaisa || Math.abs(o.vx) > 2 || Math.abs(o.r) > .01;
  }
  function vairak() { if (zaki < 1e6) zaki++; zt(); }

  /* Viens tvēriens visiem: piespiests un pavilkts = paņem, tikai uzspiests = palec */
  function nem(e, o, k) {
    if (e.button > 0) return; e.preventDefault(); e.stopPropagation(); if (e.target.releasePointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    pele.x = px(e); pele.y = py(e); pele.vx = pele.vy = 0; pele.t = performance.now(); gaida = { o: o, k: k, x: pele.x, y: pele.y, id: e.pointerId };
  }
  var gaida = null;
  function pacel() {
    var o = gaida.o, k = gaida.k, g = izm();
    if (k === 'groza') { G.splice(G.indexOf(o), 1); var n = jaunaOla(pele.x, pele.y, 0, 0); n.el.innerHTML = o.el.innerHTML; n.th = o.th; o.el.remove(); o = n; k = 'ola'; groza--; skaits(); modina = performance.now(); }
    if (k === 'bilde') { o = jaunsZakis(o, pele.x, pele.y); vairak(); saki('Zaķis rokās! Bildē tā vietā jau ir nākamais.'); k = 'zakis'; }
    o.dx = k === 'ola' ? Math.max(-o.a, Math.min(o.a, o.x - gaida.x)) : 0; o.dy = k === 'ola' ? Math.max(-o.b, Math.min(o.b, o.y - gaida.y)) : 0;
    skan(k); tur = o; tur.veids = k; o.el.classList.add('rokas'); gaida = null; sak();
  }
  function palaid(e) {
    if (gaida) {
      var o = gaida.o, k = gaida.k, g = izm(), v = Math.random() < .5 ? -1 : 1; gaida = null; if (e.type === 'pointercancel') return;
      if (k === 'ola') { skan('ola'); o.vy = -430; o.vx = v * (60 + Math.random() * 120); o.w = v * 7; }
      if (k === 'groza') { skan('ola'); o.vl = 260; grud(o.x + v * 6, o.y, 330); }
      if (k === 'zakis') { skan('zakis'); lec(o, v, g); }
      if (k === 'bilde') { if (o === 'peleks') { skan('zakis'); lec(jaunsZakis(o, pele.x, pele.y + 30), v, g); vairak(); saki('Pelēkais izlēca no rokām.'); } else $('zaki').onclick(); }
      sak(); return;
    }
    if (!tur) return; var t = tur; tur = null; t.el.classList.remove('rokas');
    t.vx = Math.max(-1500, Math.min(1500, pele.vx)); t.vy = Math.max(-1500, Math.min(1500, pele.vy));
    if (t.veids === 'ola') groz(t); else { t.vx *= .6; t.vy *= .6; if (Math.abs(t.vx) > 40) t.v = t.vx > 0 ? -1 : 1; } sak();
  }
  addEventListener('pointerup', palaid); addEventListener('pointercancel', palaid);
  // vietas bildē, kur zaķus var paņemt
  [['peleks', 1040, 325, 245, 215], ['bruns', 1372, 560, 200, 185], ['balts', 1592, 560, 90, 165], ['melns', 1686, 580, 190, 175]].forEach(function (v) {
    var d = document.createElement('div'); d.className = 'ripo zakvieta'; d.dataset.zakis = v[0]; d.setAttribute('aria-hidden', 'true'); lauks.append(d); d.vieta = v;
    d.addEventListener('pointerdown', function (e) { nem(e, v[0], 'bilde'); });
  });
  function vietas(g) { var k = g.w / M; lauks.querySelectorAll('.zakvieta').forEach(function (d) { var v = d.vieta; d.style.cssText = 'left:' + (g.x + v[1] * k) + 'px;top:' + (g.y + v[2] * k) + 'px;width:' + v[3] * k + 'px;height:' + v[4] * k + 'px'; }); }

  function solis(ms) {
    var dt = Math.min(.032, (ms - pag) / 1000 || .016), g = izm(), dzivs = !!tur; pag = ms;
    if (ms - pele.t > 60) { pele.vx *= .8; pele.vy *= .8; }
    O.forEach(function (o) {
      if (o === tur) { o.x = Math.max(o.a, Math.min(g.W - o.a, pele.x + o.dx)); o.y = Math.max(o.b, Math.min(zeme(o, g) - o.a, pele.y + o.dy)); o.w = pele.vx / 260; o.th += o.w * dt; return; }
      o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      var h = pusaugst(o), z = zeme(o, g);
      if (o.y > z - h) {
        o.y = z - h; if (o.vy > 60) o.vy *= -.32; else o.vy = 0;
        // ripo pa zāli; lēnām ola nogulstas uz sāna un pašūpojas
        o.vx *= Math.pow(.42, dt); o.w += (o.vx / ((o.a + o.b) / 2) - o.w) * Math.min(1, dt * 14);
        if (Math.abs(o.vx) < 90) { o.w += Math.sin(2 * o.th) * 26 * dt * (1 - Math.abs(o.vx) / 90); o.w *= Math.pow(.12, dt); if (Math.abs(o.vx) < 12) o.vx *= Math.pow(.05, dt); }
      }
      o.th += o.w * dt;
      if (o.x < o.b) { o.x = o.b; o.vx = Math.abs(o.vx) * .55; } if (o.x > g.W - o.b) { o.x = g.W - o.b; o.vx = -Math.abs(o.vx) * .55; }
      if (!tur) {                                  // kursors stumj
        var dx = o.x - pele.x, dy = o.y - pele.y, d = Math.hypot(dx, dy), R = o.b + 13;
        if (d < R) { var s = dx < 0 ? -1 : 1, k = 1 - d / R; o.vx += s * (260 + 900 * k) * dt * 6 + pele.vx * .16; if (pele.vy < -200) o.vy = Math.min(o.vy, pele.vy * .35); o.vx = Math.max(-1300, Math.min(1300, o.vx)); }
      }
    });
    for (var i = 0; i < O.length; i++) for (var j = i + 1; j < O.length; j++) {   // olas saduras
      var p = O[i], q = O[j]; if (Math.abs(p.z - q.z) > .045 && p !== tur && q !== tur) continue;
      var ex = q.x - p.x, ey = q.y - p.y, e = Math.hypot(ex, ey) || 1, m = (p.a + q.a) * 1.08; if (e >= m) continue;
      ex /= e; ey /= e; var pr = (m - e) / 2, rv = (q.vx - p.vx) * ex + (q.vy - p.vy) * ey;
      if (p !== tur) { p.x -= ex * pr; if (rv < 0) { p.vx += rv * ex * .85; p.vy += rv * ey * .4; } } if (q !== tur) { q.x += ex * pr; if (rv < 0) { q.vx -= rv * ex * .85; q.vy -= rv * ey * .4; } }
    }
    O.forEach(function (o) {
      if (Math.abs(o.vx) > 1.5 || Math.abs(o.vy) > 1.5 || Math.abs(o.w) > .04 || o.y < zeme(o, g) - pusaugst(o) - 1) dzivs = true;
      o.el.style.transform = 'translate(' + (o.x - o.a).toFixed(1) + 'px,' + (o.y - o.b).toFixed(1) + 'px) rotate(' + o.th.toFixed(3) + 'rad)'; o.el.style.zIndex = o === tur ? 30 : 20 - Math.round(o.z * 100);
    });
    if (grozaSolis(dt, g, ms)) dzivs = true; grozaZim(g);
    Z.forEach(function (o) { if (zakaSolis(o, dt, g)) dzivs = true; o.el.style.transform = 'translate(' + (o.x - o.W / 2).toFixed(1) + 'px,' + (o.y - o.H).toFixed(1) + 'px) rotate(' + o.r.toFixed(3) + 'rad)'; o.el.firstChild.style.transform = 'scaleX(' + o.v + ')'; o.el.style.zIndex = o === tur ? 30 : 21 - Math.round(o.z * 100); });
    raf = dzivs ? requestAnimationFrame(solis) : 0;
  }
  function sak() { if (!raf) { pag = performance.now(); raf = requestAnimationFrame(solis); } }
  addEventListener('pointermove', function (e) {
    var x = px(e), y = py(e), t = performance.now(), d = Math.max(8, t - pele.t);
    if (pele.x > -9e3) { pele.vx = pele.vx * .5 + (x - pele.x) / d * 500; pele.vy = pele.vy * .5 + (y - pele.y) / d * 500; }
    pele.x = x; pele.y = y; pele.t = t;
    if (e.pointerType === 'mouse' && !e.buttons && (tur || gaida)) palaid({ type: 'pointercancel' });
    if (gaida && Math.hypot(x - gaida.x, y - gaida.y) > 6) pacel();
    if (tur || (y > -20 && y < lauks.clientHeight + 20)) sak();
  }, { passive: true });
  addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') setTimeout(function () { if (!tur) pele.x = pele.y = -1e4; }, 0); });
  document.addEventListener('mouseleave', function () { pele.x = pele.y = -1e4; });
  addEventListener('resize', function () { vietas(izm()); modina = performance.now(); sak(); });
  $('vistas').onclick = function (e) {
    skan('vista');
    olas++; $('olu-sk').textContent = olas; var g = izm(), x = e.clientX ? px(e) : g.W * .12;
    jaunaOla(x, e.clientY ? py(e) - 20 : g.H * .6, (Math.random() - .3) * 260, -380);
  };
  function pirmas() { var g = izm(); for (var i = 0; i < 9; i++) { var o = jaunaOla(g.W * (.05 + i * .072 + Math.random() * .02), 0, 0, 0); o.th = Math.PI / 2 + (Math.random() - .5); o.y = zeme(o, g) - pusaugst(o); }
    for (i = 0; i < 19; i++) { var u = i * 2.4, q = Math.sqrt((i + .5) / 19); grozaOla(CX + Math.cos(u) * q * RX, CY + Math.sin(u) * q * RY); } groza = 19; skaits(); vietas(g); trauks.classList.add('gatavs'); }
  if (bilde.complete && bilde.naturalWidth) pirmas(); else bilde.addEventListener('load', pirmas);
  var TEKSTI = { 4: 'Četri. Vēl viss ir kontrolē.', 8: 'Astoņi. Vajadzēs vairāk burkānu.', 16: 'Sešpadsmit. Burkāni beigušies.', 32: 'Trīsdesmit divi. Kaimiņš sāk skaitīt līdzi.', 64: 'Sešdesmit četri. Tuvojamies 66,6.', 128: 'Zaķi tagad balso par to, kurš te ir saimnieks.' };
  function zt() { $('zaku-sk').textContent = zaki.toLocaleString('lv-LV'); }
  $('zaki').onclick = function () {
    skan('zakis');
    if (zaki < 1e6) zaki *= 2; zt(); $('zaku-teksts').textContent = TEKSTI[zaki] || (zaki > 9e5 ? 'Pietiek. Persijam vajag lielāku pagalmu.' : 'Jau ' + zaki.toLocaleString('lv-LV') + ' zaķi. Kurš tos baros?');
    for (var i = 0; i < Math.min(8, Math.log2(zaki)); i++) met(ZAKIS.replace(/KR/g, ZK[Math.floor(Math.random() * 4)]), 68, 93, 55 + Math.random() * 22, 'zakis-lec');
  };
  $('no-jauna').onclick = function () { zaki = 2; zt(); $('zaku-teksts').textContent = 'Atkal divi zaķi. Uz cik ilgu laiku?'; };

  // Taimeris rēķina pēc pulksteņa, tāpēc neatpaliek arī tad, kad cilne ir fonā
  var min = 6, beigas = 0, tik = 0, audio = null, DZ = { 6: ['#ff9a1f', 42], 8: ['#ffb52e', 40], 11: ['#ffdc6b', 38] };
  function laiks(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function apstat() { clearInterval(tik); tik = 0; beigas = 0; $('sakt').textContent = 'Sākt vārīt'; $('laiks').textContent = laiks(min * 60); $('laiks').classList.remove('gatavs'); }
  document.querySelectorAll('.vieda button').forEach(function (b) {
    b.onclick = function () { min = +b.dataset.min; document.querySelectorAll('.vieda button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); $('dzeltenums').setAttribute('fill', DZ[min][0]); $('dzeltenums').setAttribute('r', DZ[min][1]); apstat(); };
  });
  function zvans() { if (!audio) return; for (var i = 0; i < 6; i++) { var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .32; o.frequency.value = i % 2 ? 880 : 1175; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .3); } }
  $('sakt').onclick = function () {
    if (tik) return apstat();
    apstat(); audio = audio || (window.AudioContext ? new AudioContext() : null); if (audio) audio.resume();
    beigas = Date.now() + min * 60000; $('sakt').textContent = 'Apturēt';
    tik = setInterval(function () {
      var s = (beigas - Date.now()) / 1000; $('laiks').textContent = laiks(s);
      if (s <= 0) { apstat(); $('laiks').textContent = 'Gatavs!'; $('laiks').classList.add('gatavs'); zvans(); }
    }, 200);
  };
})();
