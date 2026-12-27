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
  $('vistas').onclick = function () { olas++; $('olu-sk').textContent = olas; met(OLA.replace(/#e8b98a/, KRASAS[olas % 4]), 3, 24, 60, 'ola-krit'); };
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
