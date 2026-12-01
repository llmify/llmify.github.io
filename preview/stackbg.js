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
    /* the tiles in a child of their own, over the wave (v6: a light blue wave sweeps behind them) */
    layer.appendChild(wave); layer.appendChild(gridEl);
    gridEl.style.backgroundSize = P + 'px ' + P + 'px';
    gridEl.style.backgroundPosition = x0 + 'px ' + y0 + 'px';
    /* the wave only inside the tiles: masked with the same grid */
    wave.style.webkitMaskSize = wave.style.maskSize = P + 'px ' + P + 'px';
    wave.style.webkitMaskPosition = wave.style.maskPosition = x0 + 'px ' + y0 + 'px';
    /* where the example starts: on phones the grid shows above it and fades out before it */
    var pr = mcard.querySelector('.mc:not(.is-probe) .mc__prompt'), chatY = pr ? pr.getBoundingClientRect().top - hr.top : H * 0.5;
    layer.style.setProperty('--sbg-chat', Math.round(chatY) + 'px');
    geom = { P: P, x0: x0, y0: y0, cols: cols, rows: rows, W: W, H: H, chatY: chatY, mask: null };
    if (W760()) phoneMask(hr, W, H);
    else { layer.style.webkitMaskImage = ''; layer.style.maskImage = ''; }
    if (TRACES) { layer.appendChild(cv); sizeCanvas(); }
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

  /* ---- traces: now and then a thin blue line runs once around a tile of the faint grid,
     with a fading tail, and goes again. A few at a time, mostly at the sides (the layer's
     mask hides the grid behind the text anyway). Paused while the hero is out of view;
     none with reduced motion. ---- */
  var geom = null, cv = document.createElement('canvas'), ctx = cv.getContext('2d'), dpr = 1;
  /* the line traces are off for now: a light blue wave behind the tiles took their place */
  var TRACES = false;
  var wave = document.createElement('div'); wave.className = 'sbg__wave';
  var gridEl = document.createElement('div'); gridEl.className = 'sbg__grid';
  cv.className = 'sbg__trace'; cv.setAttribute('aria-hidden', 'true');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sizeCanvas() {
    if (!geom) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(geom.W * dpr); cv.height = Math.round(geom.H * dpr);
    cv.style.width = geom.W + 'px'; cv.style.height = geom.H + 'px';
  }
  /* one tile of the background grid as a path, starting at corner k */
  function tilePath(x, y, w, r, k) {
    var c = [[x, y], [x + w, y], [x + w, y + w], [x, y + w]];
    ctx.beginPath();
    for (var n = 0; n <= 4; n++) {
      var a = c[(k + n) % 4], b = c[(k + n + 1) % 4], dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
      if (n === 0) ctx.moveTo(a[0] + dx * r, a[1] + dy * r);
      else if (n < 4) ctx.arcTo(a[0], a[1], a[0] + dx * r, a[1] + dy * r, r);
      if (n < 4) ctx.lineTo(b[0] - dx * r, b[1] - dy * r);
      else ctx.arcTo(a[0], a[1], a[0] + dx * r, a[1] + dy * r, r);
    }
  }
  /* phones: a mask drawn from the real positions. The grid shows everywhere in the hero
     except behind the Kontexus logo, the example (request to answer) and the Swiss line,
     with soft edges, a little stronger at the sides. The traces use the same map. */
  function phoneMask(hr, W, H) {
    var k = 0.5, m = document.createElement('canvas'); m.width = Math.ceil(W * k); m.height = Math.ceil(H * k);
    var g = m.getContext('2d');
    var side = g.createLinearGradient(0, 0, m.width, 0);
    side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(.3, 'rgba(0,0,0,.6)'); side.addColorStop(.7, 'rgba(0,0,0,.6)'); side.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = side; g.fillRect(0, 0, m.width, m.height);
    /* soft edges: the grid fades out over some 70 px towards logo, chat and Swiss line */
    g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(' + Math.round(34 * k) + 'px)'; g.fillStyle = '#000';
    function hole(r, pad) { if (r) g.fillRect((r.left - hr.left - pad) * k, (r.top - hr.top - pad) * k, (r.width + 2 * pad) * k, (r.height + 2 * pad) * k); }
    var logo = hero.querySelector('.logo'), pr = mcard.querySelector('.mc:not(.is-probe) .mc__prompt'), og = hero.querySelector('.origin');
    hole(logo && logo.getBoundingClientRect(), 14);
    if (pr) { var a = pr.getBoundingClientRect(), b = mcard.getBoundingClientRect(); hole({ left: hr.left - 60, top: a.top, width: W + 120, height: b.bottom - a.top }, 30); }
    hole(og && og.getBoundingClientRect(), 10);
    var url = m.toDataURL();
    layer.style.webkitMaskImage = 'url(' + url + ')'; layer.style.maskImage = 'url(' + url + ')';
    layer.style.webkitMaskSize = '100% 100%'; layer.style.maskSize = '100% 100%';
    geom.mask = { data: g.getImageData(0, 0, m.width, m.height).data, w: m.width, k: k };
  }
  function shown(x, y) {
    var mk = geom && geom.mask; if (!mk) return 1;
    var i = (Math.round(y * mk.k) * mk.w + Math.round(x * mk.k)) * 4 + 3;
    return (mk.data[i] || 0) / 255;
  }
  var traces = [], nextAt = 0, running = false, visible = true, rafT = 0;
  function W760() { return window.innerWidth <= 760; }
  function spawn(now) {
    var g = geom, side = Math.random() < 0.75;
    /* mostly one of the two outer columns on each side, where the grid shows */
    var c = side ? (Math.random() < 0.5 ? Math.floor(Math.random() * 2) : g.cols - 1 - Math.floor(Math.random() * 2)) : Math.floor(Math.random() * g.cols);
    var r = 1 + Math.floor(Math.random() * Math.max(1, g.rows - 3));
    /* phones: anywhere the grid shows (the mask), tried a few times */
    if (W760()) {
      for (var tries = 0; tries < 12; tries++) {
        c = Math.floor(Math.random() * g.cols); r = Math.floor(Math.random() * g.rows);
        var cx = g.x0 + (c + 0.4) * g.P, cy = g.y0 + (r + 0.4) * g.P;
        if (shown(cx, cy) > 0.5 && shown(cx - g.P * 0.4, cy - g.P * 0.4) > 0.4 && shown(cx + g.P * 0.4, cy + g.P * 0.4) > 0.4) break;
      }
      if (tries === 12) return;
    }
    traces.push({ c: c, r: r, k: Math.floor(Math.random() * 4), t0: now, dur: 1500 + Math.random() * 500 });
  }
  function tick(now) {
    rafT = 0;
    if (!geom || !visible || still || !on()) { running = false; ctx.clearRect(0, 0, cv.width, cv.height); return; }
    if (now >= nextAt && traces.length < 3) { spawn(now); nextAt = now + 600 + Math.random() * 500; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, geom.W, geom.H);
    var P = geom.P, w = 0.79 * P, rad = 0.176 * P, per = 4 * (w - 2 * rad) + 2 * Math.PI * rad;
    ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    traces = traces.filter(function (tr) {
      var p = (now - tr.t0) / tr.dur; if (p >= 1.25) return false;
      var head = Math.min(1, p) * per, tail = per * 0.38, start = Math.max(0, head - tail);
      var fade = p > 1 ? 1 - (p - 1) / 0.25 : Math.min(1, p * 4);
      var x = geom.x0 + tr.c * P + 0.005 * P, y = geom.y0 + tr.r * P + 0.005 * P;
      tilePath(x, y, w, rad, tr.k);
      var g = ctx.createLinearGradient(x, y, x + w, y + w);
      g.addColorStop(0, 'rgba(107,159,255,' + (0.55 * fade).toFixed(3) + ')'); g.addColorStop(1, 'rgba(54,116,217,' + (0.7 * fade).toFixed(3) + ')');
      ctx.strokeStyle = g;
      ctx.setLineDash([Math.max(0.01, head - start), per * 2]); ctx.lineDashOffset = -start;
      ctx.stroke();
      return true;
    });
    ctx.setLineDash([]);
    rafT = requestAnimationFrame(tick);
  }
  function startTraces() { if (TRACES && !running && !still) { running = true; rafT = requestAnimationFrame(tick); } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) startTraces(); }).observe(hero);

  var tb = 0;
  function later() { clearTimeout(tb); tb = setTimeout(function () { build(); startTraces(); }, 120); }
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
