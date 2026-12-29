/* 1) "Palielināt ekrānu": Persijs ar televizoru aizpilda visu logu, galva sakļaujas pogā "Sākums".
   2) Sānu poga izaug, ielido savā kartiņā un, kartiņu aizverot, atgriežas atpakaļ. */
(function () {
  'use strict';
  var root = document.documentElement, mierigi = matchMedia('(prefers-reduced-motion:reduce)').matches, $ = function (s, v) { return (v || document).querySelector(s); };

  /* ---------- Lielais ekrāns ---------- */
  var skat = $('.scena .skatuve'), aina = $('.aina'), scena = $('.scena'), video = $('.video'), liels = false, darbs = false, ILGUMS = mierigi ? 1 : 850;
  if (skat && video) (function () {
    var poga = document.createElement('button'), josla = document.createElement('div'), tumsa = document.createElement('div');
    poga.type = 'button'; poga.className = 'lielak'; poga.textContent = 'Palielināt ekrānu'; skat.append(poga);
    tumsa.className = 'tumsa'; aina.append(tumsa);
    josla.className = 'liela-josla'; josla.hidden = true; josla.innerHTML = '<button type="button" class="majup" aria-label="Sākums: samazināt ekrānu"><img src="img/persijs-galva.webp" width="260" height="397" alt=""><span>Sākums</span></button>'; document.body.append(josla);
    var maja = $('.majup', josla), galva = $('img', maja);

    function merkis() {                                              // kur video stāvēs lielajā skatā; tas pats aprēķins ir style.css
      var w = innerWidth, h = innerHeight, b = 74 + (parseFloat(getComputedStyle(root).getPropertyValue('--astravita-bar')) || 0), vw = Math.min(w, (h - b) * 16 / 9); return { x: (w - vw) / 2, y: b + (h - b - vw * 9 / 16) / 2, w: vw };
    }
    function lidz() { var v = video.getBoundingClientRect(), s = skat.getBoundingClientRect(), m = merkis(), k = m.w / v.width; return 'translate(' + (m.x - s.left - (v.left - s.left) * k) + 'px,' + (m.y - s.top - (v.top - s.top) * k) + 'px) scale(' + k + ')'; }
    function galvasVieta() { var a = aina.getBoundingClientRect(), k = a.width / 1920, r = root.dataset.tema === 'resnais'; return { left: a.left + (r ? 822 : 833) * k, top: a.top + 11 * k, width: (r ? 277 : 260) * k }; }
    function aizslegt(ir) { root.style.paddingRight = ir ? innerWidth - root.clientWidth + 'px' : ''; root.style.overflow = ir ? 'hidden' : ''; }

    function lido(uzAugsu, beigas) {
      var no = 'none', uz = lidz(), g = galvasVieta(); josla.hidden = false;
      var p = galva.getBoundingClientRect(), kopija = galva.cloneNode(); kopija.className = 'lido-galva'; kopija.style.cssText = 'left:' + g.left + 'px;top:' + g.top + 'px;width:' + g.width + 'px'; document.body.append(kopija); galva.style.visibility = 'hidden';
      var k = p.width / g.width, mazs = 'translate(' + (p.left - g.left) + 'px,' + (p.top - g.top) + 'px) scale(' + k + ')', o = { duration: ILGUMS, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both', direction: uzAugsu ? 'normal' : 'reverse' };
      skat.classList.add('lido');
      var A = [skat.animate([{ transform: no }, { transform: uz }], o), kopija.animate([{ transform: 'none' }, { transform: mazs }], o),
        tumsa.animate([{ opacity: 0 }, { opacity: 0, offset: innerWidth < 761 ? .08 : .55 }, { opacity: 1, offset: innerWidth < 761 ? .6 : 1 }, { opacity: 1 }], o), $('h1', skat).animate([{ opacity: 1 }, { opacity: 0, offset: .4 }, { opacity: 0 }], o),
        josla.animate([{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], o)];
      A[0].finished.then(function () { beigas(); kopija.remove(); galva.style.visibility = ''; skat.classList.remove('lido'); A.forEach(function (x) { x.cancel(); }); darbs = false; }, function () { darbs = false; });
    }
    function palielini() {
      if (liels || darbs) return; darbs = true; liels = true; aizslegt(true);
      lido(true, function () { scena.style.height = scena.offsetHeight + 'px'; document.body.classList.add('liels'); maja.focus({ preventScroll: true }); });
    }
    function samazini() {
      if (!liels || darbs) return; darbs = true; document.body.classList.remove('liels'); scena.style.height = '';
      lido(false, function () { liels = false; josla.hidden = true; aizslegt(false); poga.focus({ preventScroll: true }); });
    }
    poga.onclick = palielini; maja.onclick = samazini;
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && liels) samazini(); });
  })();

  /* ---------- Poga ielido kartiņā ---------- */
  if (mierigi || !HTMLElement.prototype.showPopover) return;
  document.querySelectorAll('dialog.sadala').forEach(function (d) {
    var ikona = $('.lieta[data-sadala="' + d.id + '"] .ikona svg'), bilde = $('.attels svg', d), vieta = null, tagad = null; if (!ikona) return;
    function mera() { if (d.open) { var r = (bilde || d).getBoundingClientRect(); if (r.width) vieta = { x: r.left, y: r.top, w: r.width, h: r.height }; } }
    function redz(r) { return r.width && r.bottom > 0 && r.top < innerHeight; }
    function lido(ieksa) {
      if (tagad) tagad();
      var a = ikona.getBoundingClientRect(); if (!vieta || !redz(a)) return;
      var vb = ikona.viewBox.baseVal, m = vb.width / vb.height, h = Math.min(vieta.h, vieta.w / m), w = h * m, x = vieta.x + (vieta.w - w) / 2, y = vieta.y + (vieta.h - h) / 2, ah = Math.min(a.height, a.width / m);
      var e = document.createElement('div'); e.className = 'lido-ikona'; e.popover = 'manual'; e.setAttribute('aria-hidden', 'true'); e.append(ikona.cloneNode(true)); e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; document.body.append(e); e.showPopover();
      var dx = a.left + a.width / 2 - x - w / 2, dy = a.top + a.height / 2 - y - h / 2, k = ah / h, s = dx < 0 ? 1 : -1;
      var T = function (q, z, r) { return 'translate(' + dx * (1 - q) + 'px,' + (dy * (1 - q) - 60 * Math.sin(q * Math.PI)) + 'px) rotate(' + r * s + 'deg) scale(' + z + ')'; };
      var kadri = [{ transform: T(0, k, 0) }, { transform: T(.12, k * 1.25, -10), offset: .2 }, { transform: T(.7, k + (1 - k) * .8, 12), offset: .7 }, { transform: T(1, 1, 0) }];
      ikona.style.visibility = 'hidden'; if (ieksa && bilde) bilde.style.opacity = 0;
      var an = e.animate(kadri, { duration: ieksa ? 720 : 620, easing: 'ease-in-out', direction: ieksa ? 'normal' : 'reverse', fill: 'both' });
      tagad = function () { tagad = null; an.onfinish = null; an.cancel(); e.remove(); ikona.style.visibility = ''; if (bilde) bilde.style.opacity = ''; };
      an.onfinish = function () {
        if (ieksa) { if (bilde) bilde.style.opacity = ''; var g = e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: bilde ? 160 : 300, fill: 'both' }); g.onfinish = function () { e.remove(); }; tagad = function () { tagad = null; e.remove(); ikona.style.visibility = ''; }; }
        else { tagad(); ikona.animate([{ transform: 'scale(1.18,.8)' }, { transform: 'scale(.9,1.14)', offset: .4 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }
      };
    }
    d.addEventListener('click', mera, true); d.addEventListener('cancel', mera); d.addEventListener('scroll', mera, { passive: true });
    new MutationObserver(function () {
      if (d.open) { d.style.animation = 'none'; mera(); d.style.animation = ''; lido(true); } else lido(false);
    }).observe(d, { attributes: true, attributeFilter: ['open'] });
  });
})();
