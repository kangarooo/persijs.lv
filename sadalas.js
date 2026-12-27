/* ===== ŠEIT IERAKSTI PASĀKUMU INFORMĀCIJU =====
   Tukšos laukus lapa nerāda. Biļešu laukā ieliec pilnu saiti (https://...). */
window.PASAKUMI = {
  eglites: { apraksts: '', kad: '', kur: '', cena: '', biletes: '' },
  blocins: { apraksts: '', kad: '', kur: '', cena: '', biletes: '' }
};

(function () {
  'use strict';
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var el = function (t, x) { var e = document.createElement(t); if (x) e.textContent = x; return e; };

  Object.keys(window.PASAKUMI).forEach(function (id) {
    var p = window.PASAKUMI[id], v = $('#' + id + ' .info'), dl = el('dl');
    if (p.apraksts) v.append(el('p', p.apraksts));
    [['Kad', p.kad], ['Kur', p.kur], ['Cena', p.cena]].forEach(function (r) { if (r[1]) dl.append(el('dt', r[0]), el('dd', r[1])); });
    if (dl.children.length) v.append(dl);
    if (/^https:\/\//.test(p.biletes)) { var a = el('a', 'Pirkt biļeti'); a.className = 'kanals'; a.href = p.biletes; v.append(a); }
    if (!p.kad) v.append(el('p', 'Datums un vieta vēl nav izziņoti.'));
  });

  // Atver un aizver sadaļas; katrai ir sava saite, piemēram, #eglites
  var logi = document.querySelectorAll('dialog.sadala');
  function atver(id) {
    var d = [].find.call(logi, function (x) { return x.id === id; });
    if (!d || d.open) return;
    logi.forEach(function (x) { if (x.open) x.close(); });
    d.showModal(); history.replaceState(null, '', '#' + id);
  }
  document.querySelectorAll('.lieta').forEach(function (b) { b.onclick = function () { atver(b.dataset.sadala); }; });
  logi.forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.aizvert')) d.close(); });
    d.addEventListener('close', function () { if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search); });
  });
  addEventListener('hashchange', function () { atver(location.hash.slice(1)); });

  // Eglīte: bumbas iedegas, kad uz tām uzspiež
  document.querySelectorAll('#eglites .bumba').forEach(function (b) { b.addEventListener('click', function () { b.classList.toggle('deg'); }); });

  // Eglīte pārvēršas: eglīte, palma, kaktuss, saldējums un atkal eglīte
  var FORMAS = ['eglite', 'palma', 'kaktuss', 'saldejums'], NAK = { eglite: 'Pārvērst par palmu', palma: 'Pārvērst par kaktusu', kaktuss: 'Pārvērst par saldējumu', saldejums: 'Atpakaļ par eglīti' };
  var egl = $('#eglites'), laiks = 0;
  function forma(f) {
    egl.dataset.forma = f; $('#parverst').textContent = NAK[f];
    var k = $('.koks', egl); k.classList.remove('puf'); k.getBoundingClientRect(); k.classList.add('puf');
  }
  function nakama() { clearTimeout(laiks); forma(FORMAS[(FORMAS.indexOf(egl.dataset.forma) + 1) % FORMAS.length]); }
  $('#parverst').onclick = nakama;
  $('.koks', egl).addEventListener('click', function (e) { if (!e.target.closest('.bumba')) nakama(); });
  new MutationObserver(function () {
    clearTimeout(laiks);
    if (egl.open) laiks = setTimeout(nakama, 1100); else forma('eglite');
  }).observe(egl, { attributes: true, attributeFilter: ['open'] });
  $('#parverst').textContent = NAK.eglite;

  // Kafijas: katram solim ir attēls (k0..k5), virsraksts, teksts un pogas uzraksts
  var KAFIJAS = {
    luvaks: { ievads: 'Nāk no Indonēzijas, un pa ceļam līdz krūzei iziet cauri dzīvniekam.',
      piezime: 'Daudzas civetas šīs kafijas dēļ tur būros, un uzraksts “savvaļas” uz pakas vēl neko nepierāda. Pajautā, no kurienes tā nāk.',
      soli: [[0, 'Oga', 'Kafijas krūmā nogatavojas sarkana oga.', 'Kas to apēdīs?'],
        [1, 'Palmu civeta', 'Naktī atnāk palmu civeta un izvēlas pašas gardākās ogas. Jā, tiešām palmu.', 'Un kas notiek tālāk?'],
        [2, 'Tas, ko visi zina', 'Oga sagremojas, bet pupiņa iznāk otrā galā. To savāc, ļoti kārtīgi nomazgā un izžāvē.', 'Vai to tiešām dzer?'],
        [3, 'Krūze', 'Pupiņas apgrauzdē, samaļ un uzvāra. Priekā, un labāk nestāsti viesiem uzreiz!', 'Vēlreiz no sākuma']] },
    liberika: { ievads: 'Reta kafijas suga no Rietumāfrikas. Neviens dzīvnieks šajā stāstā nepiedalās.',
      piezime: 'Veikalos pārsvarā ir arabika un robusta, tāpēc liberiku nākas pameklēt.',
      soli: [[4, 'Milzu pupiņa', 'Liberikas pupiņa ir liela un šķība. Blakus tai arabika izskatās pēc mazās māsas.', 'Kur tāda aug?'],
        [5, 'Kafija ar trepēm', 'Tas nav krūmiņš, bet īsts koks. Bez kopšanas tas izaug tik garš, ka pēc ogām jākāpj ar trepēm.', 'Un kā garšo?'],
        [3, 'Krūze', 'Smaržo pēc tropu augļiem, bieži to salīdzina ar džekfrūtu. Stipra, dūmakaina un nevienam nav vienaldzīga.', 'Vēlreiz no sākuma']] }
  };
  var kaf = $('#kafija'), kn = 0;
  function solis(n) {
    var k = KAFIJAS[kaf.dataset.kafija], s = k.soli[kn = n], z = $('.koks', kaf);
    kaf.dataset.solis = s[0]; $('#k-virsraksts').textContent = s[1]; $('#k-teksts').textContent = s[2]; $('#k-talak').textContent = s[3];
    $('#k-ievads').textContent = k.ievads; $('#k-piezime').textContent = k.piezime;
    kaf.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === kaf.dataset.kafija); });
    z.classList.remove('puf'); z.getBoundingClientRect(); z.classList.add('puf');
  }
  function talak() { solis((kn + 1) % KAFIJAS[kaf.dataset.kafija].soli.length); }
  $('#k-talak').onclick = talak; $('.koks', kaf).addEventListener('click', talak);
  kaf.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { kaf.dataset.kafija = b.dataset.k; solis(0); }; });
  solis(0);

  // Sarkanā aploksne
  var NOVELEJUMI = ['Lai kabatas pilnas un domas vieglas!', 'Lai katrs stāsts beidzas labāk, nekā sākās!', 'Lai veselība turas kā priede!',
    'Lai draugi atnāk paši un paliek ilgi!', 'Lai mazāk steigas un vairāk smieklu!', 'Lai veiksme atrod tavas durvis bez navigācijas!'], n = 0;
  $('#cits').onclick = function () {
    n = (n + 1) % NOVELEJUMI.length; var k = $('.novelejums'); $('span', k).textContent = NOVELEJUMI[n];
    k.classList.remove('nak'); void k.offsetWidth; k.classList.add('nak');
  };
  // Ķīniešu Jaunais gads: 2027. gada 6. februāris
  var dienas = Math.ceil((Date.UTC(2027, 1, 6) - Date.now()) / 864e5), pe = dienas % 10 === 1 && dienas % 100 !== 11;
  $('#dienas').textContent = dienas > 0 ? 'Līdz Kazas gadam ' + (pe ? 'palikusi ' : 'palikušas ') + dienas + (pe ? ' diena.' : ' dienas.') : 'Kazas gads ir klāt!';

  atver(location.hash.slice(1));
})();
