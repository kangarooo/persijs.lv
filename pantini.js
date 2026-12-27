/* ===== MELNĀ BLOCIŅA PANTIŅI =====
   Katrs ieraksts ir viena lappuse. Jaunu pantiņu pieliek ar tādu pašu bloku.
   Valoda: 'lv' vai, piemēram, 'de'. */
window.PANTINI = [
  { valoda: 'de', nosaukums: 'Opa und die Lichterkette', rindas: [
    'Opa kämpft mit der Lichterkette,', 'als ob sie hundert Knoten hätte.',
    'Der Kater sitzt im Tannenbaum', 'und träumt dort einen Wurstbrottraum.',
    'Die Oma ruft: „Wer hat den Braten?“', 'Der Hund schaut weg. Ihr dürft mal raten!',
    'Nur Papa merkt vor lauter Licht', 'den Stern auf seinem Kopfe nicht.'] },
  { valoda: 'lv', nosaukums: 'Kaķis eglē', rindas: [
    'Kaķis kāpa eglītē,', 'apsēdās tur galotnē.', 'Tagad zvaigznes vietā tur', 'kaķis savu asti tur.',
    'Tētis sauc: “Nu, kāp nu lejā!”', 'Kaķis smaida viņam sejā.'] },
  { valoda: 'lv', nosaukums: 'Rasols', rindas: [
    'Mamma rasolu mums jauca,', 'visus radus talkā sauca.', 'Katrs to pagaršot nu lēma,', 'katrs lielo karoti ņēma.',
    'Vakarā, kad ciemiņš nāca,', 'viens pats zirnis bļodā krāca.'] },
  { valoda: 'lv', nosaukums: 'Kas tur skurstenī?', rindas: [
    'Skurstenī kāds skaļi šķauda,', 'vectēvs krēslā vairs nesnauda.', 'Izlien kāds tik melns, tik melns,', 'omei šķiet, ka tas ir velns.',
    'Bet tas Salavecis bija,', 'sodrēji no bārdas lija.'] },
  { valoda: 'lv', nosaukums: 'Piparkūkas', rindas: [
    'Izdomāju izcept zaķi,', 'cepeškrāsnī tapa kaķi.', 'Cepu sirdi, sanāk zābaks,', 'brālis teica: “Garšo labāk!”',
    'Rūķis pielavījās klusi,', 'apēda man otru pusi.'] },
  { valoda: 'lv', nosaukums: 'Aizmirstais pantiņš', rindas: [
    'Nostājos pie egles stalti,', 'kājās zeķes, kļūst man salti.', 'Kur tas pants? Tas prom ir skrējis,', 'laikam aiznesis to vējis.',
    'Omīte man čukst, es jaucu.', '“Dodiet konfektes!” es saucu.'] }
];

(function () {
  'use strict';
  var KOPA = 66.6, sk = function (x) { return String(Math.round(x * 10) / 10).replace('.', ','); }, P = window.PANTINI, i = 0, $ = function (x) { return document.getElementById(x); };
  function rada(virziens) {
    var p = P[i], l = $('pants');
    l.lang = p.valoda; l.replaceChildren();
    var h = document.createElement('h3'); h.textContent = p.nosaukums; l.append(h);
    var t = document.createElement('p');
    p.rindas.forEach(function (r) { var s = document.createElement('span'); s.textContent = r; t.append(s); });
    l.append(t);
    $('lappuse').textContent = (i + 1) + '. lappuse no ' + sk(KOPA);
    $('lpp-atpakal').disabled = i === 0;
    $('lpp-talak').disabled = i === P.length - 1;
    $('lpp-beigas').style.visibility = i === P.length - 1 ? '' : 'hidden';
    $('lpp-beigas').textContent = 'Pārējās ' + sk(KOPA - P.length) + ' lappuses vēl top.';
    if (virziens) { var k = virziens > 0 ? 'uz-prieksu' : 'uz-atpakal'; l.className = 'pants'; void l.offsetWidth; l.className = 'pants ' + k; }
  }
  function skir(d) { var n = i + d; if (n < 0 || n >= P.length) return; i = n; rada(d); }
  $('lpp-atpakal').onclick = function () { skir(-1); };
  $('lpp-talak').onclick = function () { skir(1); };
  var b = $('blocins'), x0 = null;
  document.addEventListener('keydown', function (e) { if (!b.open) return; if (e.key === 'ArrowRight') skir(1); if (e.key === 'ArrowLeft') skir(-1); });
  b.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  b.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 60) skir(d < 0 ? 1 : -1); });
  rada(0);
})();
