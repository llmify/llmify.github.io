/* The stacked hero (phones, tablets, small laptops): a very faint tile grid in the
   background. It can also hold app tiles, barely visible, with those of the running
   example lit; that is switched off for now (ICONS is empty). Tiles only go into cells that touch no text (logo, title, sentence, button, the
   request, the steps, the answer, the Swiss line), so nothing gets harder to read. The
   example's applications take the free cells nearest the steps. Used by page-v6.html (the
   preview); hero.js builds the hero, this only adds the layer behind it. */
(function () {
  'use strict';
  var hero = document.getElementById('hero'), mcard = document.getElementById('mcard');
  if (!hero || !mcard) return;
  var PNG = { webling: 1, meistertask: 1 };
  /* square plates fill their tile, the others sit on a white plate (as in hero.js) */
  var SQUARE = { bexio: 1, charts: 1, docx: 1, hubspot: 1, mailchimp: 1, mwst: 1, pptx: 1, webling: 1, xlsx: 1, zapier: 1 };
  /* the applications of the examples first, then a few more */
  /* no app icons in the layer for now: only the tile pattern (the user's choice, 30.11.2026).
     To bring them back, list them here, the applications of the examples first:
     microsoft_mail, mwst, bexio, microsoft_teams, salesforce, charts, pptx, microsoft_directory,
     microsoft_calendar, fundraiso, notion, webling, mailchimp, microsoft_files, meistertask, … */
  var ICONS = [];
  var layer = document.createElement('div'); layer.className = 'sbg'; layer.setAttribute('aria-hidden', 'true');
  hero.insertBefore(layer, hero.firstChild);
  var tiles = {};

  function on() { return hero.classList.contains('is-stack') && !hero.classList.contains('is-land'); }
  function rectsOf(sel) { return [].slice.call(hero.querySelectorAll(sel)).map(function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width && r.height; }); }
  /* text by its lines, not its box: a short line leaves the rest of its row free */
  function linesOf(sel) {
    var out = [];
    [].slice.call(hero.querySelectorAll(sel)).forEach(function (e) {
      var rg = document.createRange(); rg.selectNodeContents(e);
      [].slice.call(rg.getClientRects()).forEach(function (r) { if (r.width && r.height) out.push(r); });
    });
    return out;
  }
  function hit(a, b, pad) { return !(a.right < b.left - pad || a.left > b.right + pad || a.bottom < b.top - pad || a.top > b.bottom + pad); }

  function build() {
    layer.textContent = ''; tiles = {};
    if (!on()) { layer.style.display = 'none'; return; }
    layer.style.display = '';
    var hr = hero.getBoundingClientRect(), W = hr.width, H = hr.height;
    var P = W <= 760 ? 56 : 72, t = Math.round(P * 0.8);
    var cols = Math.ceil(W / P) + 1, rows = Math.ceil(H / P) + 1;
    var x0 = Math.round((W - cols * P + (P - t)) / 2), y0 = 10;
    layer.style.setProperty('--sbg-p', P + 'px');
    layer.style.backgroundSize = P + 'px ' + P + 'px';
    layer.style.backgroundPosition = x0 + 'px ' + y0 + 'px';
    /* the text the tiles must keep clear of: the parts of the card that are not on yet still
       count, at the place they will take (the answer is measured at its full height) */
    var busy = rectsOf('.logo, .h-btn--primary, .mc:not(.is-probe) .mc__prompt, .mc:not(.is-probe) .mc__lg, .nav')
      .concat(linesOf('.tagline, .sub, .mc:not(.is-probe) .mc__rt, .origin'));
    /* the answer: the whole width it may take, since it streams in later */
    busy = busy.concat(rectsOf('.mc:not(.is-probe) .mc__ans'));
    var steps = rectsOf('.mc:not(.is-probe) .mc__row');
    var sx = steps.length ? Math.max.apply(null, steps.map(function (r) { return r.right; })) : W / 2;
    var sy = steps.length ? (steps[0].top + steps[steps.length - 1].bottom) / 2 : H / 2;
    var free = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var L = hr.left + x0 + c * P, T = hr.top + y0 + r * P;
      var box = { left: L, top: T, right: L + t, bottom: T + t };
      if (box.left < hr.left + 4 || box.right > hr.right - 4 || box.bottom > hr.bottom - 6 || box.top < hr.top + 4) continue;
      if (busy.some(function (b) { return hit(box, b, 8); })) continue;
      free.push({ r: r, c: c, x: L - hr.left, y: T - hr.top, d: Math.hypot(L + t / 2 - sx, T + t / 2 - sy) });
    }
    /* nearest to the steps first; no two tiles side by side */
    free.sort(function (a, b) { return a.d - b.d; });
    var taken = [];
    function near(f) { return taken.some(function (g) { return Math.abs(g.r - f.r) <= 1 && Math.abs(g.c - f.c) <= 1 && !(Math.abs(g.r - f.r) === 1 && Math.abs(g.c - f.c) === 1); }); }
    var k = 0;
    free.forEach(function (f) {
      if (k >= ICONS.length || near(f)) return;
      taken.push(f);
      var icon = ICONS[k++], el = document.createElement('span');
      el.className = 'sbg__t' + (SQUARE[icon] ? ' sbg__t--sq' : '');
      el.style.left = f.x + 'px'; el.style.top = f.y + 'px'; el.style.width = el.style.height = t + 'px';
      el.innerHTML = '<img src="' + (window.HERO_BASE || '') + 'icons-hd/' + icon + (PNG[icon] ? '.png' : '.svg') + '" alt="">';
      layer.appendChild(el); tiles[icon] = el;
    });
    light();
  }

  /* the applications of the example on screen are lit */
  function light() {
    var lit = {};
    [].slice.call(mcard.querySelectorAll('.mc:not(.is-probe) .mc__row img')).forEach(function (im) {
      var m = /icons-hd\/([a-z_]+)\./.exec(im.getAttribute('src') || ''); if (m) lit[m[1]] = 1;
    });
    Object.keys(tiles).forEach(function (k) { tiles[k].classList.toggle('is-lit', !!lit[k]); });
  }

  var tb = 0;
  function later() { clearTimeout(tb); tb = setTimeout(build, 120); }
  new MutationObserver(function () { light(); }).observe(mcard, { childList: true });
  /* the hero lays itself out after load and after each resize: rebuild once it has settled */
  /* only when the width changes: on phones the address bar changes the height while scrolling */
  var lastW = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; later(); } });
  window.addEventListener('load', later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  new MutationObserver(later).observe(hero, { attributes: true, attributeFilter: ['class'] });
  later();
})();
