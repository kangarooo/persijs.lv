/* Klikšķu skaņas. Viss tiek sintezēts pārlūkā, skaņas failu nav. window.SKANA('ola') atskaņo skaņu. */
(function () {
  'use strict';
  var ac = null, izeja = null, ir = true, nr = 0, pedeja = {}, poga = document.createElement('button');
  try { ir = localStorage.getItem('skanas') !== '0'; } catch (e) {}

  function tonis(c, o, t, veids, frekv, ilgums, skalums) {          // frekv: augstumi, kam skaņa izslīd cauri
    var s = c.createOscillator(), g = c.createGain(); s.type = veids; s.frequency.setValueAtTime(frekv[0], t);
    for (var i = 1; i < frekv.length; i++) s.frequency.exponentialRampToValueAtTime(frekv[i], t + ilgums * i / (frekv.length - 1));
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(skalums, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + ilgums);
    s.connect(g); g.connect(o); s.start(t); s.stop(t + ilgums + .02);
  }
  function troksnis(c, o, t, augstums, ilgums, skalums, q) {
    var n = Math.ceil(c.sampleRate * ilgums), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = augstums; f.Q.value = q || 1;
    g.gain.setValueAtTime(skalums, t); g.gain.exponentialRampToValueAtTime(.0001, t + ilgums); s.connect(f); f.connect(g); g.connect(o); s.start(t);
  }
  function kladz(c, o, t, f, ilgums, skalums) {                     // viens vistas "ko"
    var b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f * 2.6; b.Q.value = 2.2; b.connect(o);
    tonis(c, b, t, 'sawtooth', [f * .8, f * 1.25, f * .7], ilgums, skalums);
  }
  var SK = {
    poga: function (c, o, t) { var k = [1, 1.19, .89, 1.33][nr++ % 4]; tonis(c, o, t, 'triangle', [620 * k, 210 * k], .1, .5); troksnis(c, o, t, 2400, .02, .25); },
    ola: function (c, o, t) { var k = .9 + Math.random() * .3; tonis(c, o, t, 'sine', [1250 * k, 980 * k], .07, .5); tonis(c, o, t + .075, 'sine', [1050 * k, 860 * k], .05, .22); troksnis(c, o, t, 3600, .025, .5, 2); },
    grozs: function (c, o, t) { troksnis(c, o, t, 700, .12, .5, .8); SK.ola(c, o, t + .05); },
    vista: function (c, o, t) { var k = .92 + Math.random() * .2; kladz(c, o, t, 430 * k, .08, .9); kladz(c, o, t + .13, 440 * k, .08, .9); kladz(c, o, t + .27, 640 * k, .26, 1); SK.ola(c, o, t + .5); },
    zakis: function (c, o, t) { var k = .9 + Math.random() * .3; tonis(c, o, t, 'sine', [1500 * k, 2300 * k, 1700 * k], .11, .35); tonis(c, o, t + .13, 'sine', [1700 * k, 2600 * k, 1500 * k], .13, .35); tonis(c, o, t + .02, 'triangle', [150, 420, 260], .24, .45); },
    bumba: function (c, o, t) { var f = [1047, 1319, 1568, 1760][nr++ % 4]; tonis(c, o, t, 'sine', [f, f], .7, .32); tonis(c, o, t, 'sine', [f * 2.76, f * 2.76], .3, .1); },
    parvers: function (c, o, t) { tonis(c, o, t, 'triangle', [220, 1100, 760], .34, .4); troksnis(c, o, t, 1600, .3, .15, .7); },
    tv: function (c, o, t) { troksnis(c, o, t, 3000, .2, .5, .4); tonis(c, o, t, 'square', [90, 60], .12, .15); }
  };
  window.SKANA = function (kas) {
    if (!ir || !SK[kas]) return;
    var A = window.AudioContext || window.webkitAudioContext, tagad = performance.now(); if (!A || tagad - (pedeja[kas] || -1e3) < 45) return; pedeja[kas] = tagad;
    try {
      if (!ac) { ac = new A(); var k = ac.createDynamicsCompressor(); izeja = ac.createGain(); izeja.gain.value = .45; izeja.connect(k); k.connect(ac.destination); }
      if (ac.state === 'running') SK[kas](ac, izeja, ac.currentTime + .005);
      else ac.resume().then(function () { if (performance.now() - tagad < 400) SK[kas](ac, izeja, ac.currentTime + .005); }, function () {});
    } catch (e) {}
  };
  window.SKANA.saraksts = SK;

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest || t.closest('.ripo,.karsts,.tv-skana,#skanas-poga')) return;   // olām, vistām un zaķiem skaņu dod olas.js
    if (t.closest('.tv')) return SKANA('tv');
    if (t.closest('#eglites .bumba')) return SKANA('bumba');
    if (t.closest('.koks,#parverst')) return SKANA('parvers');
    if (t.closest('button,a,label,select,input')) SKANA('poga');
  }, true);

  function uzraksts() { poga.textContent = ir ? 'Izslēgt skaņas' : 'Ieslēgt skaņas'; }
  poga.type = 'button'; poga.id = 'skanas-poga'; uzraksts();
  poga.onclick = function () { ir = !ir; uzraksts(); try { localStorage.setItem('skanas', ir ? '1' : '0'); } catch (e) {} SKANA('poga'); };
  document.getElementById('sniega-poga').after(' ', poga);
})();
