/* Televizors bez raidījuma. TV.on() rāda efektus video vietā, TV.off() atdod ekrānu video.
   Efekti mainās paši vai uzspiežot. Zīmē mazā izšķirtspējā, lai izskatās pēc veca televizora. */
(function () {
  'use strict';
  var vieta = document.querySelector('.video'); if (!vieta) return;
  var W = 256, H = 144, k = document.createElement('canvas'), c = k.getContext('2d'), skana = document.createElement('button');
  k.width = W; k.height = H; k.className = 'tv'; k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'Televizors bez signāla. Uzspied, lai pārslēgtu kanālu.'); k.hidden = true;
  skana.type = 'button'; skana.className = 'tv-skana'; skana.hidden = true;
  vieta.append(k, skana);
  var mierigi = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var ieslegts = false, i = 0, sakums = 0, pedejais = 0, raf = 0, R = Math.random, sin = Math.sin;
  var kopija = document.createElement('canvas'), kc = kopija.getContext('2d'); kopija.width = W; kopija.height = H;
  var troksnis = c.createImageData(W, H);

  function sniegs(stiprums, blivums) {        // pelēks troksnis virs attēla; kontrasts ir mērens, lai ekrāns nezibsnī
    var d = troksnis.data;
    for (var n = 0; n < d.length; n += 4) { var v = 40 + R() * 150; d[n] = d[n + 1] = d[n + 2] = v; d[n + 3] = R() < blivums ? stiprums * 255 : 0; }
    kc.putImageData(troksnis, 0, 0); c.drawImage(kopija, 0, 0);
  }
  function raksts(t, x, y, izm, krasa) {
    c.font = izm + 'px Bangers,Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = izm / 5; c.strokeStyle = '#000'; c.strokeText(t, x, y); c.fillStyle = krasa || '#fff'; c.fillText(t, x, y);
  }
  function taisn(x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); }
  function aplis(x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function joslas() {
    ['#c9c9c9', '#c8c23a', '#3bbcc4', '#3aa84a', '#b545b0', '#c23a3a', '#3a49b8'].forEach(function (f, n) { taisn(Math.floor(n * W / 7), 0, W / 7 + 1, H * .72, f); });
    ['#3a49b8', '#111', '#b545b0', '#111', '#3bbcc4', '#111', '#c9c9c9'].forEach(function (f, n) { taisn(Math.floor(n * W / 7), H * .72, W / 7 + 1, H * .08, f); });
    for (var n = 0; n < 8; n++) taisn(n * W / 8, H * .8, W / 8 + 1, H * .2, 'rgb(' + [n * 30, n * 30, n * 30] + ')');
  }
  function ainava(t) {                        // "pazaudētais raidījums", ko plosa traucējumi
    taisn(0, 0, W, H, '#63cdec'); aplis(200, 34, 15, '#ffd21f'); taisn(0, 98, W, 50, '#ffe08a'); taisn(0, 84, W, 16, '#2b8fc0');
    c.strokeStyle = '#8a5326'; c.lineWidth = 7; c.beginPath(); c.moveTo(76, 118); c.quadraticCurveTo(70, 80, 84, 48); c.stroke();
    c.strokeStyle = '#1f8a4d'; c.lineWidth = 6; [-2.7, -2.1, -1, -.4, .25, 2.9].forEach(function (a) { a += sin(t * 1.4) * .06; c.beginPath(); c.moveTo(84, 48); c.quadraticCurveTo(84 + Math.cos(a) * 22, 38 + sin(a) * 20, 84 + Math.cos(a) * 38, 54 + sin(a) * 22); c.stroke(); });
  }

  var EFEKTI = [
    { ilg: 5, f: function (t) {               // baltais troksnis
      taisn(0, 0, W, H, '#333'); sniegs(.9, 1); var y = (t * 26) % (H + 40) - 40; c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(0, y, W, 30); } },
    { ilg: 5, f: function (t) {               // testa joslas
      joslas(); taisn(58, 50, 140, 34, '#000'); raksts('Nav signāla', W / 2, 68, 25); if (sin(t * 3) > .75) sniegs(.4, .25); } },
    { ilg: 6, f: function (t) {               // attēls ripo un plīst
      ainava(t); kc.clearRect(0, 0, W, H); kc.drawImage(k, 0, 0); taisn(0, 0, W, H, '#111');
      var nob = (t * 34) % (H + 14);
      for (var y = 0; y < H; y += 3) { var sy = (y + nob) % (H + 14), dx = sin(y * .09 + t * 5) * 4 + (Math.abs(y - (t * 45) % H) < 12 ? 26 : 0); if (sy < H - 3) c.drawImage(kopija, 0, sy, W, 3, dx, y, W, 3); }
      sniegs(.45, .22); } },
    { ilg: 5, f: function (t) {               // izslēdzas līdz punktam un ieslēdzas
      taisn(0, 0, W, H, '#050505'); var a = t < 1 ? 1 - t : t > 3.6 ? Math.min(1, t - 3.6) : 0, h = Math.max(2, H * a * a), w = t < 1 ? W : t < 1.7 ? W * (1.7 - t) / .7 : t > 3.6 ? W : t > 3.1 ? W * (t - 3.1) / .5 : 0;
      if (w > 4) { c.save(); c.beginPath(); c.rect((W - w) / 2, (H - h) / 2, w, h); c.clip(); if (h > 8) { taisn(0, 0, W, H, '#444'); sniegs(.8, 1); } else taisn(0, 0, W, H, '#cfd8dc'); c.restore(); }
      else aplis(W / 2, H / 2, Math.max(1, 4 - (t - 1.7) * 2), '#cfd8dc'); } },
    { ilg: 7, f: function (t) {               // kamīns
      taisn(0, 0, W, H, '#3b1d16'); for (var y = 0; y < H; y += 14) for (var x = -12 + (y / 14 % 2) * 12; x < W; x += 25) taisn(x, y, 23, 12, '#6b3226'); taisn(48, 26, 160, 118, '#120806');
      for (var n = 0; n < 26; n++) { var f = (t * .7 + n * .381) % 1, X = 74 + n * 61.8 % 108 + sin(t * 3 + n) * 5; aplis(X, 124 - f * 74, 15 * (1 - f) + 1, f < .3 ? '#ffd84a' : f < .6 ? '#f58a1f' : '#c8321a'); }
      c.save(); c.translate(128, 126); [.12, -.12].forEach(function (a) { c.save(); c.rotate(a); taisn(-56, -7, 112, 13, '#5a3216'); aplis(56, 0, 7, '#c98a52'); c.restore(); }); c.restore(); raksts('Kamīna kanāls', W / 2, 13, 15, '#ffe45c'); } },
    { ilg: 7, f: function (t) {               // akvārijs
      taisn(0, 0, W, H, '#0e6d8c'); taisn(0, 122, W, 22, '#d9b46a'); c.lineCap = 'round';
      for (var n = 0; n < 7; n++) { c.strokeStyle = n % 2 ? '#1f8a4d' : '#2aa35e'; c.lineWidth = 5; c.beginPath(); c.moveTo(14 + n * 38, 126); c.quadraticCurveTo(14 + n * 38 + sin(t * 1.5 + n) * 14, 104, 16 + n * 38, 86 - n % 3 * 9); c.stroke(); }
      [['#f58a1f', 34, 30, 0], ['#ffd21f', 62, -24, 90], ['#e0457b', 88, 19, 170]].forEach(function (z) { var x = ((z[3] + t * z[2]) % 300 + 300) % 300 - 22, y = z[1] + sin(t * 2 + z[3]) * 4, s = z[2] < 0 ? -1 : 1; c.fillStyle = z[0]; c.beginPath(); c.ellipse(x, y, 15, 9, 0, 0, 7); c.moveTo(x - 12 * s, y); c.lineTo(x - 25 * s, y - 9); c.lineTo(x - 25 * s, y + 9); c.fill(); aplis(x + 8 * s, y - 2, 2.4, '#000'); });
      for (n = 0; n < 9; n++) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.4; c.beginPath(); c.arc(205 + sin(t * 2 + n) * 5 + n % 3 * 7, 122 - (t * 24 + n * 15) % 122, 2 + n % 3, 0, 7); c.stroke(); } } },
    { ilg: 7, f: function (t) {               // laika ziņas ar palmām
      ainava(t); for (var n = 0; n < 22; n++) aplis((n * 47 + sin(t + n) * 8) % W, (t * 22 + n * 31) % H, 1.8, '#fff'); taisn(0, 114, W, 30, '#d3122a'); raksts('Laika ziņas: palmas un sniegs', W / 2, 130, 16); raksts('+28', 150, 34, 26, '#ffe45c'); raksts('-12', 150, 62, 22, '#d7f3ff'); } },
    { ilg: 5, f: function (t) {               // kāds uzsit pa televizoru, un gandrīz strādā
      var sit = t % 1.6, tuvu = sit < .5; c.save(); if (sit < .22) c.translate(sin(sit * 60) * 5, 0);
      if (tuvu) { ainava(t); sniegs(.35, .25); } else { taisn(0, 0, W, H, '#333'); sniegs(.9, 1); } c.restore();
      if (sit < .45) raksts('Bladāc!', W / 2, 40, 34, '#ffe45c'); else raksts('Nu, strādā!', W / 2, 118, 20); } }
  ];

  function beigas() {                         // izliekta ekrāna rindas un ēna
    c.fillStyle = 'rgba(0,0,0,.2)'; for (var y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
    var g = c.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function zime(t) { c.setTransform(1, 0, 0, 1, 0, 0); EFEKTI[i].f(t); beigas(); }
  function kanals(n) { i = n % EFEKTI.length; sakums = performance.now(); if (mierigi) zime(1); }
  function solis(laiks) {
    if (!ieslegts) return; raf = requestAnimationFrame(solis);
    if (laiks - pedejais < 55) return; pedejais = laiks;      // ap 18 kadriem sekundē
    var t = (laiks - sakums) / 1000;
    if (t > EFEKTI[i].ilg) { kanals(i + 1); t = 0; }
    if (t < .22 && EFEKTI[i].ilg !== 5) { c.setTransform(1, 0, 0, 1, 0, 0); taisn(0, 0, W, H, '#333'); sniegs(.9, 1); beigas(); } else zime(Math.max(0, t));
    if (skala) skala.gain.setTargetAtTime([.05, .012, .035, t > 1 && t < 3.6 ? 0 : .04, .008, .008, .012, .04][i], audio.currentTime, .05);
  }

  // Skaņa ir izslēgta, kamēr to neieslēdz ar pogu
  var audio = null, skala = null, avoti = [];
  function skanaIr(ir) {
    avoti.forEach(function (a) { a.stop(); }); avoti = []; skala = null; skana.textContent = ir ? 'Izslēgt skaņu' : 'Ieslēgt skaņu'; skana.setAttribute('aria-pressed', ir);
    if (!ir) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    skala = audio.createGain(); skala.gain.value = 0; skala.connect(audio.destination);
    var b = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate), d = b.getChannelData(0); for (var n = 0; n < d.length; n++) d[n] = R() * 2 - 1;
    var s = audio.createBufferSource(); s.buffer = b; s.loop = true; s.connect(skala); s.start();
    var o = audio.createOscillator(), og = audio.createGain(); o.type = 'sawtooth'; o.frequency.value = 100; og.gain.value = .25; o.connect(og); og.connect(skala); o.start(); avoti = [s, o];
  }
  skana.onclick = function () { skanaIr(!skala); };
  k.onclick = function () { kanals(i + 1); };

  window.TV = {
    on: function () { if (ieslegts) return; ieslegts = true; k.hidden = skana.hidden = false; vieta.classList.add('bez-signala'); kanals(0); skanaIr(false); if (!mierigi) raf = requestAnimationFrame(solis); },
    off: function () { if (!ieslegts) return; ieslegts = false; cancelAnimationFrame(raf); k.hidden = skana.hidden = true; vieta.classList.remove('bez-signala'); skanaIr(false); },
    ir: function () { return ieslegts; }, kanals: kanals, skaits: EFEKTI.length
  };
})();
