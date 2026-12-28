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
    // Augšējā josla: Persija poga uz sākumu vidū, "Aizvērt" labajā malā
    var j = document.createElement('div'), m = document.createElement('button'); j.className = 'augsa'; m.type = 'button'; m.className = 'majup';
    m.innerHTML = '<img src="img/persijs-galva.webp" width="260" height="397" alt=""><span>Sākums</span>';
    m.onclick = function () { d.close(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
    j.append(m, d.querySelector('.aizvert')); d.prepend(j);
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

  // Kafijas karte. soli: [attēls (k0..k15), virsraksts, teksts, pogas uzraksts]; pēdējā solī poga ved pie nākamās kafijas
  var KAFIJAS = [
    { v: 'Kopi Luwak', sirds: 1, ievads: 'Nāk no Indonēzijas, un pa ceļam līdz krūzei iziet cauri dzīvniekam.',
      piezime: 'Daudzas civetas šīs kafijas dēļ tur būros, un uzraksts “savvaļas” uz pakas vēl neko nepierāda. Pajautā, no kurienes tā nāk.',
      soli: [[0, 'Oga', 'Kafijas krūmā nogatavojas sarkana oga.', 'Kas to apēdīs?'],
        [1, 'Palmu civeta', 'Naktī atnāk palmu civeta un izvēlas pašas gardākās ogas. Jā, tiešām palmu.', 'Un kas notiek tālāk?'],
        [2, 'Tas, ko visi zina', 'Oga sagremojas, bet pupiņa iznāk otrā galā. To savāc, ļoti kārtīgi nomazgā un izžāvē.', 'Vai to tiešām dzer?'],
        [3, 'Krūze', 'Pupiņas apgrauzdē, samaļ un uzvāra. Priekā, un labāk nestāsti viesiem uzreiz!']] },
    { v: 'Liberika', sirds: 1, ievads: 'Reta kafijas suga no Rietumāfrikas. Neviens dzīvnieks šajā stāstā nepiedalās.',
      soli: [[4, 'Milzu pupiņa', 'Liberikas pupiņa ir liela un šķība. Blakus tai arabika izskatās pēc mazās māsas.', 'Kur tāda aug?'],
        [5, 'Kafija ar trepēm', 'Tas nav krūmiņš, bet īsts koks. Bez kopšanas tas izaug tik garš, ka pēc ogām jākāpj ar trepēm.', 'Un kā garšo?'],
        [3, 'Krūze', 'Smaržo pēc tropu augļiem, bieži to salīdzina ar džekfrūtu.']] },
    { v: 'Arabika', ievads: 'Pasaulē visvairāk audzētā kafija. Tās dzimtene ir Etiopija.',
      soli: [[6, 'Smalkā dāma', 'Maiga, saldena un viegli skābena. Aug kalnos un apvainojas par katru salnu.']] },
    { v: 'Robusta', ievads: 'Izturīga suga no Āfrikas. Bieži slēpjas espreso maisījumos un šķīstošajā kafijā.',
      soli: [[7, 'Stiprinieks', 'Rūgta, un kofeīna tajā ir apmēram divreiz vairāk nekā arabikā. Pēc trešās krūzes var pacelt ekrānu.']] },
    { v: 'Ekselsa', ievads: 'Liberikas radiniece no Āfrikas. Botāniķi vēl strīdas, vai tā ir atsevišķa suga.',
      soli: [[8, 'Mīklainā māsīca', 'Skābena un augļaina. Bieži to pievieno maisījumiem, lai garša kļūtu interesantāka.']] },
    { v: 'Stenofila', ievads: 'Ļoti reta suga no Rietumāfrikas. Pazuda no acīm uz gadu desmitiem, un tad to atrada no jauna.',
      soli: [[9, 'Melnās ogas', 'Tās ogas nogatavojas melnas, nevis sarkanas. Pacieš karstumu labāk nekā arabika.']] },
    { v: 'Jaku putna', ievads: 'Brazīlijas atbilde Kopi Luwak. Šoreiz strādā putns.',
      soli: [[10, 'Izvēlīgais putns', 'Jaku putns plantācijā nolasa gatavākās ogas. Pārējo jau vari iedomāties.']] },
    { v: 'Ziloņu', ievads: 'Taizemes kafija, kurai pupiņas vispirms apēd zilonis.',
      soli: [[11, 'Lielākais kafijas aparāts', 'Zilonis ogas apēd kopā ar pusdienām. Pēc tam kādam ir ļoti jāmeklē.']] },
    { v: 'Bezkofeīna', ievads: 'Īsta kafija, no kuras kofeīns ir gandrīz viss izņemts.',
      soli: [[12, 'Kafija, kas ļauj gulēt', 'Mazliet kofeīna tajā tomēr paliek. Der vēliem stāstiem un agriem rītiem.']] },
    { v: 'Cigoriņu', ievads: 'Nav kafija, bet izliekas ļoti pārliecinoši. To taisa no grauzdētām cigoriņu saknēm.',
      soli: [[13, 'Zilā puķe no ceļmalas', 'Tumša, rūgtena un bez kofeīna. Ziedus vasarā var redzēt ceļmalā, bet krūzē nonāk sakne. Ņūorleānā to jauc kopā ar īstu kafiju.']] },
    { v: 'Miežu', ievads: 'Vēl viena neīstā kafija: grauzdēti mieži.', piezime: 'Miežos ir glutēns.',
      soli: [[14, 'Vārpa krūzē', 'Bez kofeīna un ar maizes garozas garšu. To mierīgi var dzert arī pirms gulētiešanas.']] },
    { v: 'Ozolzīļu', ievads: 'Seno laiku kafija no grauzdētām ozolzīlēm.', piezime: 'Svaigas zīles ir rūgtas miecvielu dēļ, tāpēc pirms grauzdēšanas tās mērcē vai vāra.',
      soli: [[15, 'Vāveres noliktava', 'Riekstaina un bez kofeīna. Vienīgā kafija, par kuru jāstrīdas ar vāveri un mežacūku.']] }
  ];
  var FONI = [['#7a4a22', '#8f5a2c'], ['#173a5e', '#1f4a75'], ['#f9a94b', '#fdbd6d'], ['#d3122a', '#e2384d'], ['#5f9e3a', '#74b34c'], ['#39b8e0', '#63cdec'],
    ['#efc04a', '#f6d06f'], ['#d3122a', '#e2384d'], ['#2f8f83', '#3fa596'], ['#e58ab0', '#efa3c2'], ['#5f9e3a', '#74b34c'], ['#f0a35c', '#f6b87d'],
    ['#3a3f7a', '#494f92'], ['#f6d06f', '#fae092'], ['#4aa3d6', '#67b5e2'], ['#8fae4a', '#a2bf60']];
  var kaf = $('#kafija'), sar = $('#kafiju-saraksts'), ki = 0, kn = 0;
  KAFIJAS.forEach(function (k, i) {
    var b = el('button', k.v); b.type = 'button';
    if (k.sirds) { var h = el('i', ' ♥'); h.setAttribute('aria-label', ', Persija iecienīta'); b.append(h); }
    b.onclick = function () { ki = i; solis(0); }; sar.append(b);
  });
  function solis(n) {
    var k = KAFIJAS[ki], s = k.soli[kn = n], z = $('.koks', kaf), a = $('.attels', kaf);
    z.querySelectorAll('.forma').forEach(function (f) { f.classList.toggle('redzama', f.classList.contains('k' + s[0])); });
    a.style.setProperty('--a', FONI[s[0]][0]); a.style.setProperty('--b', FONI[s[0]][1]);
    $('#k-virsraksts').textContent = s[1]; $('#k-teksts').textContent = s[2];
    $('#k-talak').textContent = s[3] || 'Nākamā: ' + KAFIJAS[(ki + 1) % KAFIJAS.length].v;
    $('#k-ievads').textContent = k.ievads; $('#k-piezime').textContent = k.piezime || ''; $('#k-piezime').hidden = !k.piezime;
    [].forEach.call(sar.children, function (b, i) { b.setAttribute('aria-pressed', i === ki); if (i === ki) sar.scrollLeft = b.offsetLeft - sar.offsetLeft - 60; });
    z.classList.remove('puf'); z.getBoundingClientRect(); z.classList.add('puf');
  }
  function talak() { if (kn + 1 < KAFIJAS[ki].soli.length) solis(kn + 1); else { ki = (ki + 1) % KAFIJAS.length; solis(0); } }
  $('#k-talak').onclick = talak; $('.koks', kaf).addEventListener('click', talak);
  solis(0);

  // Sarkanā aploksne
  var NOVELEJUMI = ['Lai kabatas pilnas un domas vieglas!', 'Lai katrs stāsts beidzas labāk, nekā sākās!', 'Lai veselība turas kā priede!',
    'Lai draugi atnāk paši un paliek ilgi!', 'Lai mazāk steigas un vairāk smieklu!', 'Lai veiksme atrod tavas durvis bez navigācijas!'], n = 0;
  $('#cits').onclick = function () {
    n = (n + 1) % NOVELEJUMI.length; var k = $('.novelejums'); $('span', k).textContent = NOVELEJUMI[n];
    k.classList.remove('nak'); void k.offsetWidth; k.classList.add('nak');
  };
  // Ķīniešu Jaunais gads: skaita pats līdz nākamajam datumam (pusnakts Rīgā)
  var GADI = [['2027-02-06', 'Kazas'], ['2028-01-26', 'Pērtiķa'], ['2029-02-13', 'Gaiļa'], ['2030-02-03', 'Suņa'], ['2031-01-23', 'Cūkas'], ['2032-02-11', 'Žurkas'], ['2033-01-31', 'Vērša'], ['2034-02-19', 'Tīģera'], ['2035-02-08', 'Zaķa'], ['2036-01-28', 'Pūķa']];
  var zime = document.createElement('span'); zime.className = 'atlicis'; $('.l3 .ikona').append(zime);
  function vards(n, viens, daudz) { return n % 10 === 1 && n % 100 !== 11 ? viens : daudz; }
  function skaiti() {
    var tagad = Date.now(), g = null, i, sak;
    for (i = 0; i < GADI.length && !g; i++) { sak = Date.parse(GADI[i][0] + 'T00:00:00+02:00'); if (tagad < sak + 864e5) g = GADI[i]; }
    zime.hidden = !g; $('#skaititajs').hidden = !g || tagad >= sak; $('#dienas').hidden = !g; if (!g) return;
    if (tagad >= sak) { $('#dienas').textContent = 'Šodien sākas ' + g[1] + ' gads!'; zime.textContent = 'Šodien!'; return; }
    var s = Math.ceil((sak - tagad) / 1000), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    var n = [vards(v[0], 'diena', 'dienas'), vards(v[1], 'stunda', 'stundas'), vards(v[2], 'minūte', 'minūtes'), vards(v[3], 'sekunde', 'sekundes')];
    $('#dienas').textContent = 'Līdz ' + g[1] + ' gadam, kas sākas ' + +g[0].slice(8) + '. ' + (g[0].slice(5, 7) === '01' ? 'janvārī' : 'februārī') + ', vēl:';
    document.querySelectorAll('#skaititajs div').forEach(function (d, k) { d.firstChild.textContent = v[k]; d.lastChild.textContent = n[k]; });
    zime.textContent = v[0] ? v[0] + ' d. ' + v[1] + ' st.' : v[1] + ' st. ' + v[2] + ' min';
  }
  skaiti(); setInterval(skaiti, 1000);

  atver(location.hash.slice(1));
})();
