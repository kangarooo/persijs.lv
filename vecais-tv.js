/* Vecā televizora izskats, kamēr video atskaņojas: rindas, mazliet izbalējušas krāsas un reizēm noraustīšanās.
   Nopauzējot vai uzbraucot ar peli, ekrāns ir tīrs, lai var lietot YouTube pogas. */
(function () {
  'use strict';
  var v = document.querySelector('.video'), poga = document.getElementById('vecais-tv'); if (!v || !poga) return;
  var ir = true, iet = false, laiks = 0, mierigi = matchMedia('(prefers-reduced-motion:reduce)').matches;
  try { ir = localStorage.getItem('vecaisTv') !== '0'; } catch (e) {}
  var plevis = document.createElement('div'); plevis.className = 'plevis'; plevis.setAttribute('aria-hidden', 'true'); plevis.innerHTML = '<i></i>'; v.append(plevis);
  function raustas() {
    clearTimeout(laiks); if (!ir || !iet || mierigi) return;
    laiks = setTimeout(function () {
      v.classList.remove('r1', 'r2', 'r3'); void v.offsetWidth; v.classList.add('r' + (1 + Math.floor(Math.random() * 3)));
      setTimeout(function () { v.classList.remove('r1', 'r2', 'r3'); }, 650); raustas();
    }, 5000 + Math.random() * 11000);
  }
  function atjauno() { v.classList.toggle('vecs', ir && iet); poga.textContent = ir ? 'Vecais TV: ieslēgts' : 'Vecais TV: izslēgts'; poga.setAttribute('aria-pressed', ir); raustas(); }
  poga.onclick = function () { ir = !ir; try { localStorage.setItem('vecaisTv', ir ? '1' : '0'); } catch (e) {} atjauno(); };
  window.VECAIS = function (x) { if (iet !== x) { iet = x; atjauno(); } };
  atjauno();
})();
