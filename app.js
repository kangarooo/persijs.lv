(function () {
  'use strict';
  var KANALS = 'UCU7aowqZVcIRkaxIBKG-c0w';
  var $ = function (id) { return document.getElementById(id); };
  var video = (window.VIDEO || []).slice();   // jaunākais pirmais
  var tagad = 0, player = null, gatavs = false;

  // "8. stãsts: “1924. ..” Stāstnieks Persijs Ğederts." -> { nr: 8, nos: "1924. .." }
  function sadali(t) {
    t = t.replace(/ã|ă/g, 'ā').replace(/ĩ/g, 'ī').replace(/ũ/g, 'ū').replace(/Ğ/g, 'Ģ').replace(/ğ/g, 'ģ').trim();
    var m = t.match(/^(\d+)\.\s*stāsts:\s*[“"„](.+?)[”"“]/i);
    return m ? { nr: m[1], nos: m[2].replace(/([^.])\.$/, '$1') } : { nr: '', nos: t };
  }
  function datums(d) {
    if (!d) return 'Tikko pievienots';
    return new Date(d).toLocaleDateString('lv-LV', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Riga' });
  }

  function zime() {
    var ol = $('saraksts'); ol.textContent = '';
    video.forEach(function (v, i) {
      var s = sadali(v.title), li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'stasts';
      if (i === tagad) b.setAttribute('aria-current', 'true');
      var n = document.createElement('span'); n.className = 'nr'; n.textContent = s.nr;
      var x = document.createElement('span'), t = document.createElement('b'); t.textContent = s.nos;
      x.append(t, i === tagad ? 'Tagad ekrānā' : datums(v.date));
      b.append(n, x);
      b.onclick = function () { rada(i, true); $('aina').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
      li.append(b); ol.append(li);
    });
    var c = video[tagad], p = c ? sadali(c.title) : null;
    $('josla').textContent = p ? (p.nr ? p.nr + '. stāsts: ' : '') + p.nos : '';
    $('ieprieksejais').disabled = tagad >= video.length - 1;
    $('nakamais').disabled = tagad <= 0;
  }

  function ramis(id, sakt) {              // rezerves variants bez YouTube API
    var f = document.createElement('iframe');
    f.title = 'YouTube video'; f.allowFullscreen = true;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = 'https://www.youtube.com/embed/' + id + '?rel=0&playsinline=1' + (sakt ? '&autoplay=1' : '');
    var v = document.querySelector('.video'), vecs = v.querySelector('iframe,#video'); if (vecs) vecs.replaceWith(f); else v.prepend(f);
    // bez API kļūdas nepaziņo, tāpēc pārbauda sīktēlu: privātam video tas ir 120 px plats
    var i = new Image(); i.onload = function () { if (video[tagad].id === id) i.naturalWidth > 120 ? TV.off() : TV.on(); }; i.onerror = TV.on; i.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
  }
  function rada(i, sakt) {
    if (!video[i]) return;
    tagad = i; zime(); TV.on();            // rāda traucējumus, līdz video ir gatavs
    if (gatavs) player[sakt ? 'loadVideoById' : 'cueVideoById'](video[i].id);
    else { player = null; ramis(video[i].id, sakt); }
  }
  $('ieprieksejais').onclick = function () { rada(tagad + 1, true); };
  $('nakamais').onclick = function () { rada(tagad - 1, true); };

  // Atskaņotājs atver kanāla augšupielāžu sarakstu. Tā jaunākais video ir ekrānā
  // arī tad, ja videos.js vēl nav atjaunots.
  window.onYouTubeIframeAPIReady = function () {
    if (!$('video')) return;              // jau strādā rezerves variants
    var p = new YT.Player('video', {
      width: '100%', height: '100%',
      playerVars: { listType: 'playlist', list: 'UU' + KANALS.slice(2), rel: 0, playsinline: 1 },
      events: {
        onError: function () { TV.on(); },   // privāts, dzēsts vai bloķēts
        onStateChange: function (e) { if (e.data === 1 || (e.data === 5 && p.getDuration() > 0)) TV.off(); if (e.data !== 3) VECAIS(e.data === 1); },
        onReady: function () {
        if (!document.querySelector('.video').contains(p.getIframe())) return;
        player = p; gatavs = true;
        var ids = p.getPlaylist() || [], zinami = video.map(function (v) { return v.id; });
        var jauni = ids.slice(0, Math.max(0, ids.indexOf(zinami[0])));
        jauni.reverse().forEach(function (id) {
          var d = p.getVideoData() || {};
          video.unshift({ id: id, title: d.video_id === id && d.title ? d.title : 'Jauns video', date: '' });
        });
        zime();
        if (video[0]) p.cueVideoById(video[0].id);
      } }
    });
  };
  zime(); TV.on();
  var s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = function () { if (video[tagad]) ramis(video[tagad].id); };
  document.head.append(s);

  // Tēma
  var root = document.documentElement, aina = $('aina');
  document.querySelectorAll('input[name=tema]').forEach(function (r) {
    r.checked = r.value === root.dataset.tema;
    r.onchange = function () {
      root.dataset.tema = r.value; aina.classList.add('maina');
      setTimeout(function () { aina.classList.remove('maina'); }, 620);
      try { localStorage.setItem('tema', r.value); } catch (e) {}
    };
  });
})();
