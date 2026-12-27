/* Dāvanas IIN. Noteikumi 2025.-2027. gadam, pārbaudīti 27.12.2026.:
   fiziska persona, kas nav tuvinieks: 1425 € gadā no viena dāvinātāja neapliek;
   tuvinieks: neapliek; juridiska persona: apliek visu.
   Likmes: 25,5 % līdz 105 300 € gadā, 33 % virs tā, +3 % virs 200 000 €. */
(function (g) {
  'use strict';
  var N = { neapliek: 1425, slieksnis: 105300, l1: .255, l2: .33, papildu: 200000, l3: .03 };
  function rekini(cena, no, citas, ien) {
    var limits = no === 'svess' ? Math.max(0, N.neapliek - citas) : no === 'tuvs' ? Infinity : 0;
    var brivs = Math.min(cena, limits), apl = cena - brivs;
    var zem = Math.min(apl, Math.max(0, N.slieksnis - ien)), virs = apl - zem;
    var p = Math.max(0, ien + apl - Math.max(N.papildu, ien));
    var c = function (x) { return Math.round(x * 100 + 1e-7) / 100; };
    return { brivs: brivs, apl: apl, zem: zem, virs: virs, p: p, n1: c(zem * N.l1), n2: c(virs * N.l2), n3: c(p * N.l3),
      nod: c(c(zem * N.l1) + c(virs * N.l2) + c(p * N.l3)) };
  }
  g.rekiniDavanu = rekini;
  if (typeof document === 'undefined') return;
  var $ = function (i) { return document.getElementById(i); };
  var sk = function (i) { return Math.max(0, parseFloat(String($(i).value).replace(',', '.')) || 0); };
  function eur(x) {
    var d = x.toFixed(2).split('.'); return d[0].replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (d[1] === '00' ? '' : ',' + d[1]) + '\u00a0€';
  }
  function rada() {
    var cena = sk('cena'), no = $('no').value, r = rekini(cena, no, sk('citas'), sk('ienakumi'));
    $('citas').disabled = no !== 'svess';
    $('nodoklis').textContent = eur(r.nod);
    $('paskaidro').textContent = r.nod ? 'Saņēmējs maksā ' + (r.nod / cena * 100).toFixed(1).replace('.', ',') + ' % no telefona cenas' : 'Nodoklis nav jāmaksā';
    var rindas = [['Dāvanas vērtība', cena], ['Neapliekamā daļa', r.brivs], ['Apliekamā daļa', r.apl]];
    if (r.n1) rindas.push(['25,5 % no ' + eur(r.zem), r.n1]);
    if (r.n2) rindas.push(['33 % no ' + eur(r.virs), r.n2]);
    if (r.n3) rindas.push(['Papildu 3 % no ' + eur(r.p), r.n3]);
    rindas.push(['Nodoklis kopā', r.nod]);
    $('rindas').replaceChildren.apply($('rindas'), rindas.map(function (x) {
      var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = x[0]; td.textContent = eur(x[1]); tr.append(th, td); return tr;
    }));
    var n = Math.max(1, Math.round(sk('cilveki')));
    $('visiem').textContent = 'Telefoni dāvinātājam maksā ' + eur(cena * n) + ', bet saņēmēji kopā samaksā nodoklī ' + eur(Math.round(r.nod * n * 100) / 100) + '.';
  }
  ['cena', 'no', 'citas', 'ienakumi', 'cilveki'].forEach(function (i) { $(i).addEventListener('input', rada); });
  $('kalk').addEventListener('submit', function (e) { e.preventDefault(); });
  rada();
})(typeof window === 'undefined' ? globalThis : window);
