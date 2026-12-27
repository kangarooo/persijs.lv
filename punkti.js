/* Punkti ar roku rāda, kur var klikšķināt. Punkts pazūd, kad vieta atrasta. Jaunu vietu pieliec sarakstā VIETAS. */
(function () {
  'use strict';
  // [kas, vieta no kreisās malas 0..1, vieta no augšas 0..1, 1 = punkts dzīvo pašā elementā un kustas tam līdzi]
  var VIETAS = [
    ['.loto-poga', 1, 0, 1], ['.l1 .ikona', .8, .22, 1], ['.l2 .ikona', .8, .22, 1], ['.l3 .ikona', .8, .22, 1], ['.l4 .ikona', .8, .22, 1], ['.olu-bilde', .8, .5, 1],
    ['.tv', .5, .5], ['.lielak', 1, 0], ['#ieprieksejais', 1, 0], ['.temas label:not(:has(:checked))', .9, .12], ['#saraksts li:nth-child(2) button', .94, .1],
    ['#cena', .96, .1], ['#no', .96, .1], ['#cilveki', .96, .1],
    ['.vistas', .5, .42], ['.grozs-kaste.gatavs', .56, .62], ['[data-zakis=peleks]', .62, .5], ['[data-zakis=bruns]', .5, .55], ['[data-zakis=melns]', .55, .5],
    ['.vieda button:nth-child(2)', 1, 0], ['#sakt', 1, 0],
    ['#eglites .koks', .5, .62], ['#eglites .bumba:nth-child(2)', .5, .5], ['#parverst', 1, 0],
    ['#lpp-talak', 1, 0], ['#cits', 1, 0],
    ['#kafija .koks', .5, .5], ['#kafiju-saraksts button:nth-child(2)', 1, 0], ['#k-talak', 1, 0]
  ];
  var punkti = [], ir = true, poga = document.createElement('button');
  try { ir = localStorage.getItem('punkti') !== '0'; } catch (e) {}

  function redzams(r, el) { return r.width > 4 && r.height > 4 && (!el.checkVisibility || el.checkVisibility({ visibilityProperty: true })); }
  function liec() {
    if (!ir || document.hidden) return;
    var w = document.documentElement.clientWidth;
    VIETAS.forEach(function (v, i) {
      var p = punkti[i]; if (p === 0) return;                       // jau atrasts
      var el = document.querySelector(v[0]), r = el && el.getBoundingClientRect();
      if (!el || !redzams(r, el)) { if (p) p.hidden = true; return; }
      if (!p) { p = punkti[i] = document.createElement('i'); p.className = 'punkts' + (v[2] < .13 ? ' mazs' : ''); p.setAttribute('aria-hidden', 'true'); p.style.setProperty('--d', -(i % 5) * .37 + 's'); }
      var d = el.closest('dialog'), majas = v[3] ? el : d || document.body; if (p.parentNode !== majas) majas.append(p);
      p.hidden = false;
      if (v[3]) { p.style.left = v[1] * 100 + '%'; p.style.top = v[2] * 100 + '%'; return; }
      var x = r.left + r.width * v[1], y = r.top + r.height * v[2];
      if (!d && (x < 0 || x > w)) { p.hidden = true; return; }      // telefonā daļa bildes ir aiz malas
      if (v[2] < .13) { x += 5; y -= 5; }
      if (d) { var k = d.getBoundingClientRect(); x = Math.min(x, k.right - 30) - k.left - d.clientLeft + d.scrollLeft; y += d.scrollTop - k.top - d.clientTop; }
      else { x = Math.max(30, Math.min(w - 30, x)) + scrollX; y += scrollY; }
      p.style.left = x.toFixed(0) + 'px'; p.style.top = y.toFixed(0) + 'px';
    });
  }
  function nost() { punkti.forEach(function (p) { if (p) p.remove(); }); punkti = []; }
  function uzraksts() { poga.textContent = ir ? 'Paslēpt klikšķu punktus' : 'Rādīt, kur klikšķināt'; }
  poga.type = 'button'; poga.id = 'punktu-poga'; uzraksts();
  poga.onclick = function () { ir = !ir; nost(); uzraksts(); try { localStorage.setItem('punkti', ir ? '1' : '0'); } catch (e) {} liec(); };
  document.getElementById('sniega-poga').after(' ', poga);

  function atrasts(e) {
    VIETAS.forEach(function (v, i) {
      if (!punkti[i] || punkti[i].hidden) return; var el = document.querySelector(v[0]); if (!el) return;
      var r = el.getBoundingClientRect(), tas = el.contains(e.target) || (v[0].charAt(1) === 'g' && e.target.closest && e.target.closest('.grozola')) || (v[3] && e.target.closest && e.target.closest('a,button') && e.target.closest('a,button').contains(el));
      if (tas && redzams(r, el)) { punkti[i].remove(); punkti[i] = 0; }
    });
  }
  addEventListener('click', atrasts, true); addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.ripo')) atrasts(e); }, true);
  addEventListener('change', atrasts, true); addEventListener('input', atrasts, true);
  addEventListener('resize', liec); addEventListener('load', liec); setInterval(liec, 350); liec();
})();
