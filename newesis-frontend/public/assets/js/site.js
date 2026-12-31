(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || doc).querySelectorAll(s)); };

  /* testata e menu */
  var top = $('.top'), burger = $('.burger'), menu = $('.menu');
  function stuck() { top.classList.toggle('is-stuck', scrollY > 8); }
  addEventListener('scroll', stuck, { passive: true }); stuck();
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', burger.dataset[open ? 'close' : 'open']);
    menu.inert = !open; $('main').inert = open; $('.foot').inert = open;
  }
  if (burger) {
    menu.inert = true;
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  /* il tubo: parte dal quadrato blu del logo e attraversa la pagina seguendo i punti .wp */
  var main = $('main[data-flow]');
  if (main) (function () {
    var NS = 'http://www.w3.org/2000/svg', svg = doc.createElementNS(NS, 'svg'), paths = [], dots = [], total = 0, steps = [], now = 0, busy = false;
    svg.setAttribute('class', 'flow'); svg.setAttribute('aria-hidden', 'true'); main.insertBefore(svg, main.firstChild);
    function el(n, a, p) { var e = doc.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    function build() {
      if (!main.isConnected) return;
      var box = main.getBoundingClientRect(), css = getComputedStyle(root), lw = parseFloat(css.getPropertyValue('--line')), R = parseFloat(css.getPropertyValue('--turn')), pts = [], px, py;
      $$('.wp').forEach(function (e) {
        if (getComputedStyle(e).display === 'none') return;
        var r = e.getBoundingClientRect(), x = r.left - box.left, y = r.top - box.top, k = e.dataset.k;
        if (k === 'x' && px !== undefined) x = px; if (k === 'y' && py !== undefined) y = py;
        pts.push({ x: x, y: y, dot: e.hasAttribute('data-dot') }); px = x; py = y;
      });
      svg.textContent = ''; paths = []; dots = []; if (pts.length < 2) return;
      var d = 'M' + pts[0].x + ' ' + pts[0].y;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], c = pts[i + 1];
        if (!c) { d += 'L' + b.x + ' ' + b.y; break; }
        var ux = Math.sign(b.x - a.x), uy = Math.sign(b.y - a.y), vx = Math.sign(c.x - b.x), vy = Math.sign(c.y - b.y);
        if (ux === vx && uy === vy) { d += 'L' + b.x + ' ' + b.y; continue; }
        var r = Math.min(R, Math.hypot(b.x - a.x, b.y - a.y) / 2, Math.hypot(c.x - b.x, c.y - b.y) / 2);
        d += 'L' + (b.x - ux * r) + ' ' + (b.y - uy * r) + 'A' + r + ' ' + r + ' 0 0 ' + (ux * vy - uy * vx > 0 ? 1 : 0) + ' ' + (b.x + vx * r) + ' ' + (b.y + vy * r);
      }
      var defs = el('defs', {});
      $$('[data-line]').forEach(function (s, n) {
        var q = s.getBoundingClientRect(), cp = el('clipPath', { id: 'fl' + n }, defs);
        el('rect', { x: -60, y: q.top - box.top, width: box.width + 120, height: q.height + .6 }, cp);
        paths.push(el('path', { d: d, fill: 'none', stroke: s.dataset.line, 'stroke-width': lw, 'clip-path': 'url(#fl' + n + ')' }));
      });
      if (!paths.length) return;
      total = paths[0].getTotalLength(); steps = []; var max = 0, N = Math.min(900, Math.ceil(total / 12));
      for (var j = 0; j <= N; j++) { var p = paths[0].getPointAtLength(total * j / N); max = Math.max(max, p.y); steps.push(max); }
      pts.forEach(function (p) { if (p.dot) dots.push({ y: p.y, g: el('circle', { cx: p.x, cy: p.y, r: lw * .29, fill: 'var(--blue)', opacity: 0, style: 'transition:opacity .4s' }) }); });
      paths.forEach(function (p) { p.setAttribute('stroke-dasharray', total + ' ' + (total + 10)); });
      draw(true);
    }
    function goal() {
      if (calm) return total;
      var y = innerHeight * .8 - main.getBoundingClientRect().top, lo = 0, hi = steps.length - 1;
      if (scrollY + innerHeight >= root.scrollHeight - 4) return total;
      while (lo < hi) { var m = (lo + hi + 1) >> 1; if (steps[m] <= y) lo = m; else hi = m - 1; }
      return total * lo / (steps.length - 1);
    }
    function draw(jump) {
      if (!main.isConnected || !paths.length) { busy = false; return; }
      var g = goal(); now = jump === true ? g : now + (g - now) * .13; if (Math.abs(g - now) < 1) now = g;
      paths.forEach(function (p) { p.setAttribute('stroke-dashoffset', total - now); });
      var yNow = steps[Math.round(now / total * (steps.length - 1))];
      dots.forEach(function (o) { o.g.setAttribute('opacity', yNow >= o.y ? 1 : 0); });
      busy = now !== g; if (busy) requestAnimationFrame(draw);
    }
    function kick() { if (!busy && paths.length) { busy = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', kick, { passive: true });
    var t; new ResizeObserver(function () { clearTimeout(t); t = setTimeout(build, 80); }).observe(main);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(build); addEventListener('load', build); build();
  })();

  /* video della home: parte quando entra in vista, senza audio */
  var vid = $('video[data-auto]');
  if (vid && !calm && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { if (!vid.dataset.hold) { var p = vid.play(); if (p) p.catch(function () {}); } } else if (!vid.paused) { vid.dataset.auto = 'paused'; vid.pause(); } });
  }, { threshold: .35 }).observe(vid);

  /* loghi in movimento: pausa */
  $$('.marq-ctl button').forEach(function (b) {
    b.addEventListener('click', function () { var m = doc.getElementById(b.getAttribute('aria-controls')), off = m.classList.toggle('off'); b.setAttribute('aria-pressed', off); $('span', b).textContent = b.dataset[off ? 'play' : 'pause']; });
  });

  /* podcast: YouTube si carica solo dopo il clic */
  $$('[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = doc.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0'; f.title = b.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true;
      var v = b.parentNode; v.textContent = ''; v.appendChild(f); f.focus();
    });
  });

  /* indice del manuale */
  var toc = $$('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) toc.forEach(function (a) { a.classList.toggle('on', a.hash === '#' + e.target.id); }); }); }, { rootMargin: '-20% 0px -70% 0px' });
    $$('.chap').forEach(function (c) { io.observe(c); });
  }

  /* modulo candidature: stesso servizio usato dal sito attuale */
  var form = $('form[data-endpoint]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('.form-msg', form), btn = $('button[type=submit]', form), data = [];
    $$('input,select,textarea', form).forEach(function (i) { if (i.name) data.push({ field: i.name, value: i.type === 'checkbox' ? i.checked : i.value }); });
    btn.disabled = true; msg.className = 'form-msg'; msg.textContent = '';
    fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ form: form.dataset.form, submissionData: data }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); msg.textContent = form.dataset.ok; })
      .catch(function () { msg.classList.add('err'); msg.innerHTML = form.dataset.ko; })
      .then(function () { btn.disabled = false; });
  });
})();
