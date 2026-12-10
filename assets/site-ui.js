/* Practice pages: show the first 4 insight cards (2x2 on desktop), with a button for the rest. */
(function () {
  var hi = (document.documentElement.lang || '').indexOf('hi') === 0;
  document.querySelectorAll('section').forEach(function (sec) {
    if (sec.classList.contains('clc-category-group')) return;
    var cards = Array.prototype.filter.call(sec.children, function (el) { return el.matches && el.matches('a.artcard'); });
    if (cards.length <= 4) return;
    var extra = cards.slice(4);
    extra.forEach(function (c) { c.classList.add('clc-more-hidden'); });
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'clc-more-btn'; btn.setAttribute('aria-expanded', 'false');
    btn.textContent = (hi ? 'और लेख देखें (' : 'More articles (') + extra.length + ')';
    btn.addEventListener('click', function () {
      extra.forEach(function (c) { c.classList.remove('clc-more-hidden'); });
      btn.setAttribute('aria-expanded', 'true'); btn.remove();
    });
    sec.appendChild(btn);
  });
})();
/* Our Process: reveal steps one after another when the section scrolls into view. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var lists = document.querySelectorAll('.steps');
  if (!lists.length) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; el.classList.add('in'); io.unobserve(el);
      setTimeout(function () { el.classList.add('done'); }, 1200);   /* hover then reacts without delay */
    });
  }, { threshold: 0.2 });
  lists.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;          /* already visible on load: no animation */
    el.classList.add('js-steps'); io.observe(el);
  });
})();
/* Mobile/tablet: Practice Areas list in the side box collapses to a single tappable bar. */
(function () {
  document.querySelectorAll('.side-box').forEach(function (box) {
    var h = box.querySelector('.sbh'), nav = box.querySelector('nav');
    if (!h || !nav) return;
    box.classList.add('clc-collapsible');
    if (!nav.id) nav.id = 'side-nav-' + Math.random().toString(36).slice(2, 7);
    h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0');
    h.setAttribute('aria-controls', nav.id); h.setAttribute('aria-expanded', 'false');
    function toggle() { var o = box.classList.toggle('open'); h.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
})();

/* Areas of Engagement: accordion on phones (first group open). */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width:760px)').matches) return;
  document.querySelectorAll('.groups').forEach(function (g) {
    var items = Array.prototype.filter.call(g.children, function (d) { return d.querySelector(':scope>h3') && d.querySelector(':scope>ul'); });
    if (items.length < 3) return;
    g.classList.add('acc');
    items.forEach(function (d, i) {
      var h = d.querySelector(':scope>h3');
      h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0');
      if (i === 0) d.classList.add('open');
      h.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');
      function t() { var o = d.classList.toggle('open'); h.setAttribute('aria-expanded', o ? 'true' : 'false'); }
      h.addEventListener('click', t);
      h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
    });
  });
})();
