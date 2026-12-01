/* «Mehr als ein Chat» (page-v6.html, the preview) with the Kontexus X as the one thing that
   moves; styles and the idea in v6.css. The X stays at the middle of the window and turns
   with every pixel of scroll; a thin line runs only behind it. Four blocks (apps,
   permissions, approval in its chat, Switzerland) are each held on a «floor» while their
   pieces come out of the X one by one, then a short pause with one more full turn. A faint
   tile grid shows only between the blocks and stands still while a block is held.
   Scrolling back takes the pieces back in. Reduced motion: nothing of this, the cards stay
   side by side. (A gear version is page-v6-zahnrad.html with v6z.js, lab only.) */
(function () {
  'use strict';
  var spin = document.getElementById('spin'), slot = document.getElementById('wheelSlot');
  var nav = document.querySelector('.nav');
  if (!spin || !slot) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  spin.classList.add('is-on');
  var x = slot.querySelector('.spin__x');
  var panels = [].slice.call(spin.querySelectorAll('.spin__panels > .ptile'));
  var N = panels.length;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  /* a steady window height: on phones the browser's address bar comes and goes while
     scrolling and changes the height by up to ~120 px; following that made the X and the
     blocks jump. The height is only taken anew when the width changes or it changes a lot. */
  var VH = window.innerHeight, VW = window.innerWidth;
  function vhNow() {
    if (window.innerWidth !== VW || Math.abs(window.innerHeight - VH) > 160) { VW = window.innerWidth; VH = window.innerHeight; }
    return VH;
  }
  function q1(el, s) { return el.querySelector(s); }

  /* text pieces: the title of a card, and its paragraph cut into sentences */
  function sentences(p) {
    var parts = p.textContent.trim().split(/(?<=\.)\s+/);
    p.textContent = '';
    return parts.map(function (t, i) {
      var s = document.createElement('span'); s.className = 'pop pop--txt'; s.textContent = t + (i < parts.length - 1 ? ' ' : '');
      p.appendChild(s); return s;
    });
  }
  /* Switzerland as dots: the outline of Natural Earth 1:10m (public domain, 749 points), a hex grid of points
     inside it, positions as shares of the width and height of the map */
  var CH = [[0.554,0.028],[0.589,0.028],[0.607,0.076],[0.643,0.076],[0.679,0.076],[0.714,0.076],[0.411,0.124],[0.446,0.124],[0.482,0.124],[0.518,0.124],[0.554,0.124],[0.589,0.124],[0.625,0.124],[0.661,0.124],[0.696,0.124],[0.732,0.124],[0.768,0.124],[0.250,0.173],[0.357,0.173],[0.393,0.173],[0.429,0.173],[0.464,0.173],[0.500,0.173],[0.536,0.173],[0.571,0.173],[0.607,0.173],[0.643,0.173],[0.679,0.173],[0.714,0.173],[0.750,0.173],[0.786,0.173],[0.268,0.221],[0.304,0.221],[0.339,0.221],[0.375,0.221],[0.411,0.221],[0.446,0.221],[0.482,0.221],[0.518,0.221],[0.554,0.221],[0.589,0.221],[0.625,0.221],[0.661,0.221],[0.696,0.221],[0.732,0.221],[0.768,0.221],[0.804,0.221],[0.250,0.269],[0.286,0.269],[0.321,0.269],[0.357,0.269],[0.393,0.269],[0.429,0.269],[0.464,0.269],[0.500,0.269],[0.536,0.269],[0.571,0.269],[0.607,0.269],[0.643,0.269],[0.679,0.269],[0.714,0.269],[0.750,0.269],[0.786,0.269],[0.232,0.317],[0.268,0.317],[0.304,0.317],[0.339,0.317],[0.375,0.317],[0.411,0.317],[0.446,0.317],[0.482,0.317],[0.518,0.317],[0.554,0.317],[0.589,0.317],[0.625,0.317],[0.661,0.317],[0.696,0.317],[0.732,0.317],[0.768,0.317],[0.179,0.365],[0.214,0.365],[0.250,0.365],[0.286,0.365],[0.321,0.365],[0.357,0.365],[0.393,0.365],[0.429,0.365],[0.464,0.365],[0.500,0.365],[0.536,0.365],[0.571,0.365],[0.607,0.365],[0.643,0.365],[0.679,0.365],[0.714,0.365],[0.750,0.365],[0.161,0.414],[0.196,0.414],[0.232,0.414],[0.268,0.414],[0.304,0.414],[0.339,0.414],[0.375,0.414],[0.411,0.414],[0.446,0.414],[0.482,0.414],[0.518,0.414],[0.554,0.414],[0.589,0.414],[0.625,0.414],[0.661,0.414],[0.696,0.414],[0.732,0.414],[0.768,0.414],[0.804,0.414],[0.839,0.414],[0.982,0.414],[0.143,0.462],[0.179,0.462],[0.214,0.462],[0.250,0.462],[0.286,0.462],[0.321,0.462],[0.357,0.462],[0.393,0.462],[0.429,0.462],[0.464,0.462],[0.500,0.462],[0.536,0.462],[0.571,0.462],[0.607,0.462],[0.643,0.462],[0.679,0.462],[0.714,0.462],[0.750,0.462],[0.786,0.462],[0.821,0.462],[0.857,0.462],[0.893,0.462],[0.964,0.462],[0.125,0.510],[0.161,0.510],[0.196,0.510],[0.232,0.510],[0.268,0.510],[0.304,0.510],[0.339,0.510],[0.375,0.510],[0.411,0.510],[0.446,0.510],[0.482,0.510],[0.518,0.510],[0.554,0.510],[0.589,0.510],[0.625,0.510],[0.661,0.510],[0.696,0.510],[0.732,0.510],[0.768,0.510],[0.804,0.510],[0.839,0.510],[0.875,0.510],[0.911,0.510],[0.946,0.510],[0.982,0.510],[0.107,0.558],[0.143,0.558],[0.179,0.558],[0.214,0.558],[0.250,0.558],[0.286,0.558],[0.321,0.558],[0.357,0.558],[0.393,0.558],[0.429,0.558],[0.464,0.558],[0.500,0.558],[0.536,0.558],[0.571,0.558],[0.607,0.558],[0.643,0.558],[0.679,0.558],[0.714,0.558],[0.750,0.558],[0.786,0.558],[0.821,0.558],[0.857,0.558],[0.893,0.558],[0.929,0.558],[0.964,0.558],[0.054,0.607],[0.089,0.607],[0.125,0.607],[0.161,0.607],[0.196,0.607],[0.232,0.607],[0.268,0.607],[0.304,0.607],[0.339,0.607],[0.375,0.607],[0.411,0.607],[0.446,0.607],[0.482,0.607],[0.518,0.607],[0.554,0.607],[0.589,0.607],[0.625,0.607],[0.661,0.607],[0.696,0.607],[0.732,0.607],[0.768,0.607],[0.804,0.607],[0.839,0.607],[0.875,0.607],[0.911,0.607],[0.982,0.607],[0.036,0.655],[0.071,0.655],[0.107,0.655],[0.143,0.655],[0.179,0.655],[0.214,0.655],[0.250,0.655],[0.286,0.655],[0.321,0.655],[0.357,0.655],[0.393,0.655],[0.429,0.655],[0.464,0.655],[0.500,0.655],[0.536,0.655],[0.571,0.655],[0.607,0.655],[0.643,0.655],[0.679,0.655],[0.714,0.655],[0.750,0.655],[0.786,0.655],[0.821,0.655],[0.857,0.655],[0.893,0.655],[0.054,0.703],[0.089,0.703],[0.196,0.703],[0.232,0.703],[0.268,0.703],[0.304,0.703],[0.339,0.703],[0.375,0.703],[0.411,0.703],[0.446,0.703],[0.482,0.703],[0.554,0.703],[0.589,0.703],[0.625,0.703],[0.661,0.703],[0.696,0.703],[0.732,0.703],[0.804,0.703],[0.839,0.703],[0.875,0.703],[0.911,0.703],[0.036,0.751],[0.214,0.751],[0.250,0.751],[0.286,0.751],[0.321,0.751],[0.357,0.751],[0.393,0.751],[0.429,0.751],[0.464,0.751],[0.571,0.751],[0.607,0.751],[0.643,0.751],[0.679,0.751],[0.714,0.751],[0.821,0.751],[0.893,0.751],[0.018,0.800],[0.054,0.800],[0.196,0.800],[0.232,0.800],[0.268,0.800],[0.304,0.800],[0.339,0.800],[0.375,0.800],[0.411,0.800],[0.446,0.800],[0.589,0.800],[0.625,0.800],[0.661,0.800],[0.696,0.800],[0.214,0.848],[0.250,0.848],[0.286,0.848],[0.321,0.848],[0.357,0.848],[0.393,0.848],[0.429,0.848],[0.464,0.848],[0.607,0.848],[0.643,0.848],[0.679,0.848],[0.232,0.896],[0.268,0.896],[0.304,0.896],[0.339,0.896],[0.375,0.896],[0.411,0.896],[0.446,0.896],[0.661,0.896],[0.250,0.944],[0.286,0.944],[0.321,0.944],[0.393,0.944],[0.661,0.993]];
  function swissMap(card) {
    var vis = card.querySelector('.card__vis'), map = document.createElement('div'); map.className = 'chmap'; map.setAttribute('aria-hidden', 'true');
    var list = CH.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (d) {
      var e = document.createElement('i'); e.className = 'chdot pop'; e.style.left = (d[0] * 100).toFixed(2) + '%'; e.style.top = (d[1] * 100).toFixed(2) + '%'; e._p = d; map.appendChild(e); return e;
    });
    vis.insertBefore(map, vis.firstChild);
    return list;
  }
  function pop(el, txt) { if (el) el.classList.add('pop'); if (el && txt) el.classList.add('pop--txt'); return el; }
  function seg(el, to) { return { seg: el, to: to }; }

  var headEl = spin.querySelector('.spin__main .section__head');
  /* the title is not shown: the hero says it and the blocks show it; it stays for screen
     readers and search engines (v6.css) */
  headEl.classList.add('spin__srhead');

  /* the order of the pieces, per card: things and text take turns */
  var steps = panels.map(function (card) {
    var h = pop(q1(card, '.card__txt h3'), true), s = sentences(q1(card, '.card__txt p'));
    var tiles = [].slice.call(card.querySelectorAll('.miniwall > li:not(.tile--empty)')).map(function (t) { return pop(t); });
    if (card.id === 'rechte') {
      /* two connectors: Outlook Kalender (Lesen erlaubt, Ändern nachfragen), then bexio
         (Lesen erlaubt, Ändern bleibt aus) */
      var perms = card.querySelectorAll('.perm'), segs = card.querySelectorAll('.perm .seg');
      return [pop(perms[0]), h, seg(segs[0], 2), s[0], seg(segs[1], 1), pop(perms[1]), seg(segs[2], 2)].concat(s.slice(1)).filter(Boolean);
    }
    if (card.id === 'freigabe') {
      var sts = [].slice.call(card.querySelectorAll('.chatx__st')).map(function (e) { return pop(e); });
      return [pop(q1(card, '.chatx__b'))].concat(sts, [h, pop(q1(card, '.ask')), s[0]], s.slice(1)).filter(Boolean);
    }
    if (card.id === 'souveraenitaet') {
      var flag = tiles.filter(function (t) { return !t.classList.contains('tile--leaf'); }), leaf = tiles.filter(function (t) { return t.classList.contains('tile--leaf'); });
      /* dots come out of the X and form Switzerland (west to east, in batches); then the
         flag at Bern, the title, the two sentences, the leaf with the sentence about the power */
      var batches = swissMap(card), B = [];
      for (var b = 0; b < 7; b++) B.push({ batch: batches.filter(function (d, n) { return n % 7 === b; }) });
      return B.concat([flag[0], h, s[0], s[1], leaf[0]]).concat(s.slice(2)).filter(Boolean);
    }
    /* card 1: the apps, the title and the sentences in between */
    return [tiles[0], h, tiles[1], tiles[2], s[0], tiles[3], tiles[4], tiles[5], s[1]].concat(tiles.slice(6), s.slice(2)).filter(Boolean);
  });
  var units = panels;

  /* a thing comes out of the X: --fx/--fy is the way from its own place to the X's centre,
     measured at the moment it comes out (the X stays put while the page moves) */
  function aimOne(st) {
    if (!st.nodeType || st.classList.contains('pop--txt')) return;
    var wr = slot.getBoundingClientRect(), wx = wr.left + wr.width / 2, wy = wr.top + wr.height / 2;
    var was = st.style.transition; st.style.transition = 'none';
    var fx = parseFloat(st.style.getPropertyValue('--fx')) || 0, fy = parseFloat(st.style.getPropertyValue('--fy')) || 0;
    var r = st.getBoundingClientRect();
    /* while it is out, its box sits at the X scaled down: its own place is that minus the offset */
    var cx = r.left + r.width / 2 - (st.classList.contains('is-on') ? 0 : fx), cy = r.top + r.height / 2 - (st.classList.contains('is-on') ? 0 : fy);
    st.style.setProperty('--fx', (wx - cx).toFixed(1) + 'px');
    st.style.setProperty('--fy', (wy - cy).toFixed(1) + 'px');
    void st.offsetWidth; st.style.transition = was;
  }


  /* the shaft the X travels down: drawn around the X, as far as the section reaches; its
     dashes run with the scroll */
  var stageEl = spin.querySelector('.spin__stage');
  var shaft = document.createElement('span'); shaft.className = 'spin__shaft'; shaft.setAttribute('aria-hidden', 'true');
  slot.appendChild(shaft);

  /* one floor per block (see v6.css) */
  var deck = spin.querySelector('.spin__panels');
  var floors = units.map(function (el, i) {
    var f = document.createElement('div'); f.className = 'spin__floor' + (el.id === 'rechte' ? ' spin__floor--short' : '');
    el.parentNode.insertBefore(f, el); f.appendChild(el); return f;
  });
  /* like in the app: the X is the working indicator; while it builds a block its arms flare
     and its core pulses (hero.css kxFlare / kxCore) */
  var OUT = [[3, -3], [3, 3], [-3, 3], [-3, -3]];
  [].slice.call(x.querySelectorAll('line')).forEach(function (l, i) { l.classList.add('kxa'); l.style.setProperty('--ox', OUT[i][0] + 'px'); l.style.setProperty('--oy', OUT[i][1] + 'px'); });
  var core = x.querySelector('circle'); if (core) core.classList.add('kxc');

  /* a finished block leaves a step on the line: shown only as a gap in the line (the mark
     element is kept for its position, but hidden in v6.css) */
  var nodes = units.map(function (el) {
    var n = document.createElement('span'); n.className = 'spin__node'; n.setAttribute('aria-hidden', 'true');
    var img = el.querySelector('.miniwall .tile:not(.tile--empty) img, .perm__hd img, .chatx__st img');
    if (el.id === 'souveraenitaet') { var fl = el.querySelector('.tile:not(.tile--empty):not(.tile--leaf) .tile__face'); if (fl) n.innerHTML = fl.innerHTML; }
    else if (img) n.innerHTML = '<img src="' + img.getAttribute('src') + '" alt="">';
    stageEl.appendChild(n); return n;
  });
  /* the faint tile grid, only in the spaces between the blocks. It moves exactly as the
     content does: while a block is held, the content stands still and so do the tiles;
     while the page travels to the next block, they move with it. One fixed layer; its
     grid offset is the scroll minus the held stretches, its patches sit in the gaps. */
  var tiles = document.createElement('div'); tiles.className = 'spin__tiles'; tiles.setAttribute('aria-hidden', 'true');
  spin.insertBefore(tiles, spin.firstChild);
  function cssNum(el, name, fb) { var v = parseFloat(getComputedStyle(el).getPropertyValue(name)); return isNaN(v) ? fb : v; }
  var shown = steps.map(function () { return -1; });
  /* measured once and again only when a block changes size (placeBlocks), not every frame:
     on phones every layout read during scrolling costs */
  var heights = units.map(function () { return 0; }), padTop = 0, lastMaskT = '', lastMaskS = '', lastT = 0;
  var raf = 0, rot = null;
  function frame(now) {
    raf = 0;
    var wr = slot.getBoundingClientRect(), wy = wr.top + wr.height / 2;
    /* where the blocks are held: at the X's height */
    var refY = wy;
    /* the X turns with every pixel of scroll, like a winch: while a block is held, it
       builds it; between the blocks, it takes the page down */
    /* each block is held for its floor: the first 55 % build it, the rest is a pause to
       read, during which the X makes one more full turn (two on phones) before the page moves on */
    var extra = 0, pausePx = 0;
    floors.forEach(function (f, i) {
      var hh = heights[i], fr = f.getBoundingClientRect(), L = Math.max(1, fr.height - hh);
      var dp = clamp((refY - fr.top - hh / 2 - 0.55 * L) / (0.45 * L), 0, 1);
      extra += (window.innerWidth <= 760 ? 720 : 360) * dp; pausePx += dp * 0.45 * L;   /* two turns in the pause on phones */
    });
    var target = (window.scrollY - pausePx) * 0.3 + extra;
    if (rot === null) rot = target;
    /* smoothing by time, not by frame: a dropped frame on a phone does not make it jump */
    var dt = lastT && now ? Math.min(100, now - lastT) : 16; lastT = now || 0;
    rot += (target - rot) * (1 - Math.exp(-dt / (window.innerWidth <= 760 ? 40 : 70)));   /* phones: follows the finger more closely */
    x.style.transform = 'rotate(' + rot.toFixed(2) + 'deg)';


    /* the shaft's dashes run with every pixel of scroll, also while a block is held: the
       X keeps working and the line keeps the motion (standing still took the life out of it) */
    var vh = vhNow(), navH = nav ? nav.getBoundingClientRect().bottom : 60;
    var travel = window.scrollY;
    /* the line: only the path behind the X, from the start of the section down to it */
    var st = stageEl.getBoundingClientRect(), yA = Math.max(st.top, navH - 40);
    shaft.style.top = (yA - wr.top).toFixed(1) + 'px';
    /* as in the app, the line stops short of the X: a gap of a few pixels before its arms */
    var lineEnd = wy - wr.width * 0.5 - 6;
    shaft.style.height = Math.max(0, lineEnd - yA).toFixed(1) + 'px';
    var gaps = [];
    var busy = false;

    steps.forEach(function (list, i) {
      var fr = floors[i].getBoundingClientRect(), h = heights[i];
      var held = Math.max(1, fr.height - h);
      /* it starts once it is in view (its top at 80 % of the window) and builds evenly from
         there until 55 % of its hold: the floor's top moves one pixel per pixel of scroll, so
         the pieces come out at an even pace */
      var startTop = vh * 0.8, holdTop = refY - h / 2;
      var local = clamp((startTop - fr.top) / Math.max(1, (startTop - holdTop) + held * 0.55), 0, 1);
      if (local > 0 && local < 1) busy = true;
      /* its step on the line: where the X stands when the block lets go; shown once the X is past it */
      var ny = fr.bottom - h / 2 - st.top;
      nodes[i].style.top = ny.toFixed(1) + 'px';
      nodes[i].style.left = (wr.left + wr.width / 2 - st.left).toFixed(1) + 'px';
      var nodeOn = refY >= fr.bottom - h / 2 - 1;
      nodes[i].classList.toggle('is-on', nodeOn);
      /* and short of each step mark: the line leaves a gap above and below it */
      if (nodeOn) gaps.push(st.top + ny - yA);
      var k = Math.floor(local * list.length + 0.001);
      if (k === shown[i]) return;
      shown[i] = k;
      list.forEach(function (st, j) {
        var on = j < k;
        if (st.seg) { var at = on ? st.to : 0; st.seg.dataset.at = at; st.seg.style.setProperty('--s', at); return; }
        if (st.batch) {
          /* the map's dots: their way from the X is computed from the map's box and each dot's
             place in it, not measured dot by dot (that cost a layout pass per dot on phones) */
          var mp = st.batch[0] && st.batch[0].parentNode, mr = mp && mp.getBoundingClientRect(), xr = slot.getBoundingClientRect();
          var wx = xr.left + xr.width / 2, wy2 = xr.top + xr.height / 2;
          st.batch.forEach(function (d) {
            if (on && !d.classList.contains('is-on') && mr) {
              d.style.setProperty('--fx', (wx - (mr.left + d._p[0] * mr.width)).toFixed(1) + 'px');
              d.style.setProperty('--fy', (wy2 - (mr.top + d._p[1] * mr.height)).toFixed(1) + 'px');
            }
            d.classList.toggle('is-on', on);
          });
          return;
        }
        if (on && !st.classList.contains('is-on')) aimOne(st);
        st.classList.toggle('is-on', on);
      });
    });
    slot.classList.toggle('is-busy', busy);
    /* the tile layer: the content's own travel (scroll minus the held stretches) */
    var phoneW = window.innerWidth <= 760;   /* no tile layer between the blocks on phones */
    tiles.style.display = phoneW ? 'none' : '';
    if (!phoneW) {
    var heldPx = 0, rects = units.map(function (el) { return el.getBoundingClientRect(); });
    floors.forEach(function (f, i) { var fr = f.getBoundingClientRect(), hh = heights[i]; heldPx += clamp((refY - hh / 2) - fr.top, 0, Math.max(0, fr.height - hh)); });
    var virt = window.scrollY - heldPx;
    var phone = window.innerWidth <= 760, P = phone ? 56 : cssNum(document.documentElement, '--wall-p', 80);
    var X0 = phone ? 0 : cssNum(document.documentElement, '--wall-x', 0);
    var top0 = Math.max(st.top, navH), bot0 = Math.min(st.bottom, vh);
    tiles.style.top = top0.toFixed(1) + 'px'; tiles.style.height = Math.max(0, bot0 - top0).toFixed(1) + 'px';
    tiles.style.backgroundSize = P + 'px ' + P + 'px';
    tiles.style.backgroundPosition = X0.toFixed(1) + 'px ' + ((((-virt - top0) % P) + P) % P).toFixed(1) + 'px';
    /* patches: only in the gaps between two blocks. None above the first block: there the
       hero's tiles scroll away over them, and the two grids moving differently looked odd */
    var spots = [], cx = (rects[0].left + rects[0].right) / 2;
    for (var gi = 0; gi < rects.length - 1; gi++) {
      var a = rects[gi].bottom, b = rects[gi + 1].top;
      if (b - a < 60 || b < top0 || a > bot0) continue;
      var y = (a + b) / 2 - top0, hgt = Math.min(b - a, vh) * 0.42;
      spots.push('radial-gradient(ellipse ' + Math.round(window.innerWidth * 0.36) + 'px ' + Math.round(hgt) + 'px at ' + Math.round(cx) + 'px ' + Math.round(y) + 'px, #000 0%, transparent 100%)');
    }
    var mk = spots.length ? spots.join(', ') : 'linear-gradient(transparent, transparent)';
    if (mk !== lastMaskT) { lastMaskT = mk; tiles.style.webkitMaskImage = mk; tiles.style.maskImage = mk; }
    }
    /* the gaps as a mask on the line: faded in at the top, cut out around each step mark */
    /* soft gaps: the line fades out over 14 px into each gap and back in, and fades out
       before the X as well */
    var g = ['transparent 0', '#000 60px'];
    gaps.sort(function (a, b) { return a - b; }).forEach(function (c) {
      g.push('#000 ' + Math.round(c - 22) + 'px', 'transparent ' + Math.round(c - 8) + 'px', 'transparent ' + Math.round(c + 8) + 'px', '#000 ' + Math.round(c + 22) + 'px');
    });
    g.push('#000 calc(100% - 18px)', 'transparent 100%');
    var m = 'linear-gradient(180deg, ' + g.join(', ') + ')';
    if (m !== lastMaskS) { lastMaskS = m; shaft.style.webkitMaskImage = m; shaft.style.maskImage = m; }
    if (Math.abs(target - rot) > 0.05) raf = requestAnimationFrame(frame); else lastT = 0;
  }
  /* each block sticks with its middle at the X's height: top = middle of the window minus
     half its own height (no transform, so before it is held it stays in its place) */
  function placeBlocks() {
    var navH = nav ? nav.getBoundingClientRect().height : 60, vh = vhNow();
    padTop = parseFloat(getComputedStyle(stageEl).paddingTop) || 0;
    units.forEach(function (el, i) {
      heights[i] = el.offsetHeight;
      el.style.top = Math.round(vh / 2 + navH / 2 - el.offsetHeight / 2) + 'px';
      /* the X's place in the middle, in the same steady pixels (desktop and tablet; phones
         set it in frame()) */
      if (window.innerWidth > 760) slot.style.top = Math.round(vh / 2 + navH / 2 - slot.offsetWidth / 2) + 'px';
      /* the same hold for every block, whatever its height: the floor is the block plus the
         hold (a little shorter for the permissions, which the approval follows closely) */
      /* phones get a longer hold: there one moved through the blocks too quickly */
      var phone = window.innerWidth <= 760;
      var hold = vh * (el.id === 'rechte' ? (phone ? 1.4 : 0.85) : (phone ? 1.8 : 1.1));
      floors[i].style.height = Math.round(el.offsetHeight + hold) + 'px';
    });
  }
  placeBlocks();
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { placeBlocks(); kick(); }); units.forEach(function (el) { ro.observe(el); }); }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener('scroll', kick, { passive: true });
  /* re-place only when the steady height or the width really changed */
  var placedFor = '';
  window.addEventListener('resize', function () { var k = window.innerWidth + 'x' + vhNow(); if (k !== placedFor) { placedFor = k; placeBlocks(); } kick(); });
  kick();
})();

/* the bar shows where one is: the link of the section that crosses the line at 40 % of the
   window height is marked (.is-current). The FAQ and the footer have no link, so there none is. */
(function () {
  'use strict';
  var links = [].slice.call(document.querySelectorAll('.nav__links a[href^="#"]'));
  if (!links.length) return;
  var ids = ['usecases', 'produkt', 'preise', 'faq'];
  var secs = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var cur = null, raf = 0;
  function update() {
    raf = 0;
    var line = window.innerHeight * 0.4, id = null;
    secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) id = s.id; });
    if (id === cur) return;
    cur = id;
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-current', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  function kick() { if (!raf) raf = requestAnimationFrame(update); }
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  update();
})();

/* the language menu closes on a click outside it or on Escape */
(function () {
  var dd = document.querySelector('.langdd'); if (!dd) return;
  document.addEventListener('click', function (e) { if (dd.open && !dd.contains(e.target)) dd.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dd.open) { dd.open = false; dd.querySelector('summary').focus(); } });
})();
