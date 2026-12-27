/* Olas un zaķi: bildes joki un olu taimeris */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, olas = 0, zaki = 2, mierigi = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var OLA = document.querySelector('.skaititaji svg').outerHTML, KRASAS = ['#e8b98a', '#fff7e8', '#cfe6c8', '#c98a5a'];
  var ZAKIS = '<svg viewBox="0 0 90 100"><path d="M28 48Q12 6 28 6t14 38M60 48Q78 6 62 6T48 44" fill="KR" stroke="#000" stroke-width="5" stroke-linejoin="round"/><ellipse cx="45" cy="66" rx="30" ry="28" fill="KR" stroke="#000" stroke-width="5"/><circle cx="34" cy="60" r="4"/><circle cx="56" cy="60" r="4"/><path d="M40 70h10l-5 6z" fill="#e58ab0" stroke="#000" stroke-width="3" stroke-linejoin="round"/><path d="M45 76v6M20 72h-14M70 72h14" stroke="#000" stroke-width="3" stroke-linecap="round"/></svg>';
  var ZK = ['#b9b2aa', '#fff', '#8a6a4f', '#4a4a52'];
  function met(html, no, lidz, y, klase) {
    if (mierigi || $('krit').children.length > 40) return;
    var d = document.createElement('div'); d.className = klase; d.innerHTML = html; d.style.left = no + Math.random() * (lidz - no) + '%'; d.style.top = y + '%'; d.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px');
    $('krit').append(d); setTimeout(function () { d.remove(); }, 1500);
  }
  /* Ripināmās olas: stumj ar peli, paķer un met, liek grozā */
  var lauks = document.querySelector('.skatuve'), bilde = document.querySelector('.panorama'), O = [], pele = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 }, tur = null, raf = 0, pag = 0, groza = 0;
  function izm() { var b = bilde.getBoundingClientRect(), l = lauks.getBoundingClientRect(); return { x: b.left - l.left - lauks.clientLeft, y: b.top - l.top - lauks.clientTop, w: b.width, h: b.height, W: lauks.clientWidth, H: lauks.clientHeight }; }
  function jaunaOla(x, y, vx, vy) {
    if (O.length >= 36) { var v = O.shift(); v.el.remove(); }
    var d = document.createElement('div'), g = izm(), a = Math.max(13, g.w * .0165) * (.9 + Math.random() * .25);
    d.className = 'ripo'; d.innerHTML = OLA.replace(/#e8b98a/, KRASAS[Math.floor(Math.random() * 4)]); d.style.width = a * 2 + 'px'; lauks.append(d);
    var o = { el: d, x: x, y: y, vx: vx, vy: vy, th: Math.random() * 6, w: vx / a, a: a, b: a * 1.27, z: Math.random() * .1 };
    d.addEventListener('pointerdown', function (e) { e.preventDefault(); d.setPointerCapture(e.pointerId); tur = o; o.dx = o.x - px(e); o.dy = o.y - py(e); d.classList.add('rokas'); pele.vx = pele.vy = 0; sak(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { d.addEventListener(n, function () { if (tur !== o) return; tur = null; d.classList.remove('rokas'); o.vx = Math.max(-1500, Math.min(1500, pele.vx)); o.vy = Math.max(-1500, Math.min(1500, pele.vy)); groz(o); sak(); }); });
    O.push(o); sak(); return o;
  }
  function px(e) { return e.clientX - lauks.getBoundingClientRect().left - lauks.clientLeft; }
  function py(e) { return e.clientY - lauks.getBoundingClientRect().top - lauks.clientTop; }
  function zeme(o, g) { return g.H - g.h * (.03 + o.z); }                        // katrai olai mazliet savs dziļums zālē
  function pusaugst(o) { var s = Math.sin(o.th), c = Math.cos(o.th); return Math.sqrt(o.a * o.a * s * s + o.b * o.b * c * c); }
  function groz(o) {
    var g = izm(), x = (o.x - g.x) / g.w, y = (o.y - g.y) / g.h;
    if (x < .365 || x > .54 || y < .5 || y > .8) return false;
    O.splice(O.indexOf(o), 1); o.el.classList.add('groza'); setTimeout(function () { o.el.remove(); }, 350); groza++; $('groza-sk').textContent = groza;
    if (groza === 6) $('ola-teksts').textContent = 'Pusducis! Pankūkām pietiek.'; if (groza === 12) $('ola-teksts').textContent = 'Ducis! Persijs ir lepns.'; if (groza === 67) $('ola-teksts').textContent = '66,6 olas. Viena ir mazliet ieplīsusi.';
    return true;
  }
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
    raf = dzivs ? requestAnimationFrame(solis) : 0;
  }
  function sak() { if (!raf) { pag = performance.now(); raf = requestAnimationFrame(solis); } }
  addEventListener('pointermove', function (e) {
    var x = px(e), y = py(e), t = performance.now(), d = Math.max(8, t - pele.t);
    if (pele.x > -9e3) { pele.vx = pele.vx * .5 + (x - pele.x) / d * 500; pele.vy = pele.vy * .5 + (y - pele.y) / d * 500; }
    pele.x = x; pele.y = y; pele.t = t; if (tur || (y > -20 && y < lauks.clientHeight + 20)) sak();
  }, { passive: true });
  addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') setTimeout(function () { if (!tur) pele.x = pele.y = -1e4; }, 0); });
  document.addEventListener('mouseleave', function () { pele.x = pele.y = -1e4; });
  addEventListener('resize', sak);
  $('vistas').onclick = function (e) {
    olas++; $('olu-sk').textContent = olas; var g = izm(), x = e.clientX ? px(e) : g.W * .12;
    jaunaOla(x, e.clientY ? py(e) - 20 : g.H * .6, (Math.random() - .3) * 260, -380);
  };
  function pirmas() { var g = izm(); for (var i = 0; i < 9; i++) { var o = jaunaOla(g.W * (.06 + i * .105 + Math.random() * .03), 0, 0, 0); o.th = Math.PI / 2 + (Math.random() - .5); o.y = zeme(o, g) - pusaugst(o); } }
  if (bilde.complete && bilde.naturalWidth) pirmas(); else bilde.addEventListener('load', pirmas);
  var TEKSTI = { 4: 'Četri. Vēl viss ir kontrolē.', 8: 'Astoņi. Vajadzēs vairāk burkānu.', 16: 'Sešpadsmit. Burkāni beigušies.', 32: 'Trīsdesmit divi. Kaimiņš sāk skaitīt līdzi.', 64: 'Sešdesmit četri. Tuvojamies 66,6.', 128: 'Zaķi tagad balso par to, kurš te ir saimnieks.' };
  function zt() { $('zaku-sk').textContent = zaki.toLocaleString('lv-LV'); }
  $('zaki').onclick = function () {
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
