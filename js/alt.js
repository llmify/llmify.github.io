// chatgpt-alternative-schweiz/: the three examples in the hero stage. All three are in the
// HTML; without JavaScript the first one shows and the tabs stay hidden.
(function () {
  var bar = document.querySelector('.vs__tabs');
  if (!bar) return;
  var tabs = [].slice.call(bar.querySelectorAll('[role="tab"]'));
  var sys = [].slice.call(document.querySelectorAll('.vs__side li'));
  function show(i, focus) {
    var used = tabs[i].getAttribute('data-uses').split(' ');
    sys.forEach(function (s) { s.classList.toggle('is-on', used.indexOf(s.getAttribute('data-k')) >= 0); });
    tabs.forEach(function (t, k) {
      var on = k === i, p = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      p.hidden = !on;
      p.classList.toggle('is-in', on);
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) {
      var n = tabs.length, k = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); show(k % n, true);
    });
  });
  bar.hidden = false;
  show(0);
})();
