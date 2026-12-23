/* Stitchnotbitch v2: class photo, sketch bench, blanket, toy box, headings. No library. Everything rests when nothing happens. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var C = JSON.parse($('#cfg').textContent), J = C.js, wa = function (t) { return 'https://wa.me/' + C.phone + '?text=' + encodeURIComponent(t); };
  function seen(el, fn, m) { if (!('IntersectionObserver' in window)) return fn(); var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: m || '0px 0px -12% 0px' }); o.observe(el); }

  /* headings are stitched in letter by letter; a safety shows them all after 3 s without a scroll event reaching them */
  $$('h2').forEach(function (h) { if (still || !H.classList.contains('motion')) h.classList.add('seen'); else seen(h, function () { h.classList.add('seen'); }); });
  addEventListener('beforeprint', function () { $$('h2').forEach(function (h) { h.classList.add('seen'); }); });

  /* ---- class photo ---- */
  var stage = $('.stage');
  if (stage) (function () {
    var kids = $$('.k', stage), tag = $('.tag', stage), btn = $('#unravel'), yarn = false, busy = false, cur;
    function rest() { kids.forEach(function (k) { k.classList.add('rest'); k.classList.remove('re'); }); H.classList.add('rest-all'); }
    if (H.classList.contains('motion')) setTimeout(rest, 3600); else rest();
    function show(k) {
      cur = k; tag.href = k.href; tag.firstChild.nodeValue = k.dataset.n; $('small', tag).textContent = k.dataset.cm + ' cm · ' + C.hello + ' →'; tag.classList.add('on');
      var s = stage.getBoundingClientRect(), r = k.getBoundingClientRect(), w = tag.offsetWidth, x = Math.max(8 - s.left, Math.min(r.left - s.left + r.width * .45, innerWidth - s.left - w - 12)), y = Math.max(-30, r.top - s.top - tag.offsetHeight + 8);
      tag.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(-3deg)';
    }
    function hop(k) { if (still || yarn) return; k.classList.remove('hop'); void k.offsetWidth; k.classList.add('hop'); }
    kids.forEach(function (k) {
      k.addEventListener('animationend', function (e) { if (e.animationName === 'hop') k.classList.remove('hop'); });
      if (fine) { k.addEventListener('mouseenter', function () { if (busy || yarn) return; show(k); hop(k); }); k.addEventListener('focus', function () { show(k); }); }
      else k.addEventListener('click', function (e) { if (yarn) return; e.preventDefault(); show(k); hop(k); });
    });
    stage.addEventListener('mouseleave', function () { tag.classList.remove('on'); });
    D.addEventListener('click', function (e) { if (!fine && !e.target.closest('.k')) tag.classList.remove('on'); });
    if (btn) btn.addEventListener('click', function () {
      if (busy) return; tag.classList.remove('on'); rest(); yarn = !yarn; $('span', btn).textContent = yarn ? J.ravel : J.unravel;
      if (still) { kids.forEach(function (k) { k.classList.toggle('un', yarn); $('img', k).style.visibility = yarn ? 'hidden' : ''; }); return; }
      busy = true; stage.scrollIntoView({ block: 'center', behavior: 'smooth' });
      kids.forEach(function (k) { k.classList.remove('un', 're', 'hop'); void k.offsetWidth; k.classList.add(yarn ? 'un' : 're'); });
      setTimeout(function () { busy = false; if (!yarn) kids.forEach(function (k) { k.classList.remove('re'); }); }, yarn ? 1200 : 1700);
    });
  })();

  /* ---- the bench ---- */
  var bench = $('#bench');
  if (bench) (function () {
    var f = $('#mk'), paper = $('.paper'), hook = $('.hook'), strand = $('#strand'), yb = $('.yb'), cnt = $('.count b'), forT = $('.for'), letter = $('.letter'), send = $('#send'), mail = $('#mail'), dockA = $('.dock a'), b, ready = false, touched = false, n0 = 0;
    var last = '', started = false;
    function v(n) { var e = f.elements[n]; return e ? (e.value || '').trim() : ''; }
    function design() { return { animal: v('animal'), a: v('a'), b: v('b'), c: v('c'), extra: v('extra'), yarn: v('yarn') }; }
    function code() { return [v('animal'), v('a'), v('b'), v('c'), v('extra'), v('yarn'), v('size')].join('.'); }
    function lab(n) { var i = $('input[name=' + n + ']:checked', f); return i ? i.dataset.l || '' : ''; }
    function place(x, y) { // x, y as shares of the canvas
      var c = bench.getBoundingClientRect(), p = paper.getBoundingClientRect(), X = c.left - p.left + x * c.width, Y = c.top - p.top + y * c.height, hs = hook.getBoundingClientRect().width;
      hook.style.transform = 'translate(' + (X - hs * .13) + 'px,' + (Y - hs * .13) + 'px)';
      var bx = p.width - yb.offsetWidth * .6 - 10, by = p.height - yb.offsetHeight * .75;
      strand.setAttribute('d', 'M' + X + ' ' + Y + 'C' + (X + 30) + ' ' + (Y + 90) + ' ' + (bx - 70) + ' ' + (by + 40) + ' ' + bx + ' ' + by);
    }
    function text() {
      var other = v('animal') === 'other', what = other ? (v('what') || lab('animal')) : lab('animal'), L = [J.hi.replace('{what}', what), ''];
      L.push(J.main + ': ' + lab('a'), J.second + ': ' + lab('b'), J.kind + ': ' + lab('yarn').toLowerCase());
      if (!other && v('extra') !== 'none') L.push(J.extra + ': ' + lab('extra').toLowerCase() + ' (' + lab('c') + ')');
      L.push(J.size + ': ' + lab('size'));
      if (v('who')) L.push(J['for'] + ': ' + v('who')); if (v('when')) L.push(J.when + ': ' + v('when'));
      return L.join('\n');
    }
    function words() {
      var t = text(), full = t + '\n\n' + J.sketch + ': ' + location.href.split('#')[0] + '#friend=' + code();
      letter.textContent = t; send.href = wa(full); mail.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(J.mail_s) + '&body=' + encodeURIComponent(full);
      forT.hidden = !v('who'); forT.textContent = C['for'] + ' ' + v('who');
      ['a', 'b', 'c'].forEach(function (n) { var s = $('[data-swn=' + n + ']'); if (s) s.textContent = lab(n); });
      var o = v('animal') === 'other'; $('#fo').hidden = !o; $('#fx').hidden = o; $('#fc').hidden = o || v('extra') === 'none';
    }
    function make(how) {
      words(); if (!ready) return; var c = code().split('.').slice(0, 6).join('.'); if (c === last) return;
      var was = last.split('.'), now = c.split('.'); if (how !== 'new' && was[0] === now[0] && was[5] === now[5]) how = how || 'recolour'; else how = 'new'; last = c;
      b.make(design(), how);
    }
    function load(c) { var p = c.split('.'), k = ['animal', 'a', 'b', 'c', 'extra', 'yarn', 'size']; p.forEach(function (x, i) { var e = k[i] && $('input[name=' + k[i] + '][value="' + x.replace(/[^a-z]/g, '') + '"]', f); if (e) e.checked = true; }); }
    function yarnCol(d) { var y = Yarn.YARN[d.a]; return typeof y === 'string' ? y : y[0]; }
    function begin() {
      if (started) return; started = true;
      b = new Yarn.Bench(bench, { scale: Math.min(1.5, Math.max(1, (devicePixelRatio || 1) * bench.clientHeight / 760)), still: still,
        start: function (t) { n0 = t.stitches; paper.classList.add('on'); strand.style.display = ''; yb.style.setProperty('--y', yarnCol(t.d)); strand.style.stroke = yarnCol(t.d); },
        tick: function (x, y, i, n) { place(x, y); cnt.textContent = Math.round(i / n * n0).toLocaleString(C.lang); yb.style.transform = 'rotate(' + (-i * .35) + 'deg) scale(' + (1 - i / n * .28) + ')'; },
        done: function (t) { paper.classList.remove('on'); cnt.textContent = (t.stitches || 0).toLocaleString(C.lang); strand.style.display = 'none'; yb.style.setProperty('--y', yarnCol(t.d)); if (t.d.animal === 'other') cnt.parentNode.style.visibility = 'hidden'; else cnt.parentNode.style.visibility = ''; } });
      ready = true; make('new');
    }
    function fromHash(go) { var m = /friend=([a-z.]+)/.exec(location.hash); if (!m) return false; load(m[1]); words(); if (ready) make('new'); if (go) $('.or').scrollIntoView(); return true; }
    f.addEventListener('input', function (e) { touched = true; make(); }); f.addEventListener('submit', function (e) { e.preventDefault(); });
    addEventListener('hashchange', function () { fromHash(true); });
    $('.dice').addEventListener('click', function () {
      function r(n, not) { var l = $$('input[name=' + n + ']', f).filter(function (i) { return i.value !== not && !(n === 'animal' && (i.value === 'other' || i.checked)); }); return (l[Math.floor(Math.random() * l.length)].checked = true); }
      r('animal'); r('a'); r('b', v('a')); r('c', v('a')); r('extra'); r('yarn'); make('new');
    });
    fromHash(location.hash.indexOf('friend=') > 0); words(); seen(paper, begin, '0px 0px -25% 0px');
    // the one bar at the bottom sends the sketch while the bench is on screen (never while the photo card above it is)
    if (dockA && 'IntersectionObserver' in window) { var h0 = dockA.href, t0 = $('span', dockA).textContent; new IntersectionObserver(function (e) { var on = e[0].isIntersecting; $('span', dockA).textContent = on ? C.send : t0; dockA.dataset.live = on ? 1 : ''; if (!on) dockA.href = h0; }, { rootMargin: '-45% 0px -45% 0px' }).observe($('.make .grid')); dockA.addEventListener('click', function () { if (dockA.dataset.live) dockA.href = send.href; }); }
  })();

  /* ---- the blanket: filter and height order, squares slide to their new place ---- */
  var bl = $('#blanket');
  if (bl) (function () {
    var sq = $$('.sq', bl), tall = $('#tall'), order = sq.slice();
    function apply(fn) {
      if (still || !bl.animate) return fn(); var a = new Map(); sq.forEach(function (s) { if (!s.hidden) a.set(s, s.getBoundingClientRect()); }); fn();
      sq.forEach(function (s, i) { if (s.hidden) return; var o = a.get(s), n = s.getBoundingClientRect(); if (o) { if (o.left !== n.left || o.top !== n.top) s.animate([{ transform: 'translate(' + (o.left - n.left) + 'px,' + (o.top - n.top) + 'px)', zIndex: 2 }, { transform: 'none', zIndex: 2 }], { duration: 620, delay: i * 12, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'backwards' }); } else s.animate([{ transform: 'scale(.3)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' }); });
    }
    $$('.flt [data-k]').forEach(function (b) { b.addEventListener('click', function () { $$('.flt [data-k]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); apply(function () { sq.forEach(function (s) { s.hidden = b.dataset.k !== 'all' && s.dataset.k && s.dataset.k !== b.dataset.k; }); }); }); });
    tall.addEventListener('click', function () { var on = tall.getAttribute('aria-pressed') !== 'true'; tall.setAttribute('aria-pressed', on); apply(function () { (on ? sq.slice().sort(function (p, q) { return (+q.dataset.cm || 0) - (+p.dataset.cm || 0); }) : order).forEach(function (s) { bl.appendChild(s); }); }); });
    if (fine) sq.forEach(function (s) { s.addEventListener('mouseenter', function () { var i = $('img.v', s); if (i && i.dataset.src) { i.onload = function () { s.classList.add('has'); }; i.src = i.dataset.src; delete i.dataset.src; } }); });
  })();

  /* ---- the toy box: a small pile of round things that falls, settles and goes to sleep ---- */
  var box = $('#box');
  if (box) (function () {
    var bt = $$('button', box), out = $('#picked'), B = [], W, Ht, raf = 0, prev, quiet = 0, drag = null;
    function pick(x) { bt.forEach(function (o) { o.classList.toggle('pick', o === x.el); }); out.innerHTML = ''; var s = D.createElement('span'); s.textContent = J.pick.replace('{what}', x.el.dataset.n); var a = D.createElement('a'); a.href = wa(J.like.replace('{what}', x.el.dataset.n)); a.target = '_blank'; a.rel = 'noopener'; a.textContent = C.box_ask; a.dataset.tap = 'wa'; out.appendChild(s); out.appendChild(a); out.className = 'pickd'; }
    bt.forEach(function (el) { el.addEventListener('click', function () { var x = B.filter(function (o) { return o.el === el; })[0] || { el: el }; if (x.moved) { x.moved = 0; return; } pick(x); if (x.r && !still) { x.vy = -760; x.w = (Math.random() - .5) * 9; wake(); } }); });
    $('#shake').addEventListener('click', function () { if (still || !B.length) return; box.scrollIntoView({ block: 'center', behavior: 'smooth' }); B.forEach(function (o) { o.vx = (Math.random() - .5) * 1700; o.vy = -500 - Math.random() * 1000; o.w = (Math.random() - .5) * 16; }); wake(); });
    if (still) return;
    function size() { W = box.clientWidth; Ht = box.clientHeight - 30; }
    function setup() {
      box.classList.add('live'); size(); var u = Math.sqrt(W * Ht * .66 / bt.length / 3.1416) * .93; u = Math.min(u, 92);
      B = bt.map(function (el, i) { var im = $('img', el), s = +el.dataset.s, w = +im.getAttribute('width'), h = +im.getAttribute('height'), r = u * s, k = r * 2.24 / Math.sqrt(w * h) , pw = w * k, ph = h * k; el.style.width = pw + 'px'; return { el: el, r: r * .98, w2: pw / 2, h2: ph / 2, x: r + (i * 97 % 100) / 100 * (W - 2 * r), y: -r - i * u * 1.05, vx: (i % 5 - 2) * 40, vy: 0, a: (i % 7 - 3) * .16, w: 0 }; });
      wake();
    }
    function wake() { quiet = 0; if (!raf) { prev = 0; raf = requestAnimationFrame(frame); } }
    function step(dt) {
      var i, j, p, q, n = B.length, e = 0;
      for (i = 0; i < n; i++) { p = B[i]; if (drag && drag.o === p) { p.vx = (drag.x - p.x) * 18; p.vy = (drag.y - p.y) * 18; } else p.vy += 2300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; p.w *= .985; }
      for (var it = 0; it < 5; it++) {
        for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
          p = B[i]; q = B[j]; var dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 >= m * m || !d2) continue;
          var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = (m - d) * .5; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
          var rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (rv < 0) { var J2 = -(1 + (rv < -160 ? .22 : 0)) * rv * .5; p.vx -= J2 * nx; p.vy -= J2 * ny; q.vx += J2 * nx; q.vy += J2 * ny; var tv = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx, fr = tv * .06; p.vx += fr * -ny; p.vy += fr * nx; q.vx -= fr * -ny; q.vy -= fr * nx; p.w += tv / p.r * .012; q.w += tv / q.r * .012; }
        }
        for (i = 0; i < n; i++) { p = B[i]; if (p.x < p.r) { p.x = p.r; if (p.vx < 0) p.vx *= -.3; } if (p.x > W - p.r) { p.x = W - p.r; if (p.vx > 0) p.vx *= -.3; } if (p.y > Ht - p.r) { p.y = Ht - p.r; if (p.vy > 0) p.vy *= p.vy > 160 ? -.24 : 0; p.vx *= .985; p.w += (p.vx / p.r - p.w) * .1; } }
      }
      for (i = 0; i < n; i++) { p = B[i]; p.a -= Math.sin(p.a) * .006; e = Math.max(e, Math.abs(p.vx) + Math.abs(p.vy) * .5); } return e;
    }
    function frame(t) {
      raf = 0; if (!prev) prev = t; var dt = Math.min(.032, (t - prev) / 1000 || .016); prev = t; var e = step(dt / 2); e = Math.max(e, step(dt / 2));
      B.forEach(function (p) { p.el.style.transform = 'translate(' + (p.x - p.w2).toFixed(1) + 'px,' + (p.y - p.h2).toFixed(1) + 'px) rotate(' + p.a.toFixed(3) + 'rad)'; });
      quiet = e < 26 && !drag ? quiet + 1 : 0; if (quiet < 24 && !D.hidden) raf = requestAnimationFrame(frame); else B.forEach(function (p) { p.vx = p.vy = p.w = 0; });
    }
    if (fine) { box.addEventListener('pointerdown', function (e) { var el = e.target.closest('button'), o = el && B.filter(function (x) { return x.el === el; })[0]; if (!o) return; e.preventDefault(); drag = { o: o, x: o.x, y: o.y, sx: e.clientX, sy: e.clientY }; o.moved = 0; wake(); });
      addEventListener('pointermove', function (e) { if (!drag) return; var r = box.getBoundingClientRect(); drag.x = e.clientX - r.left; drag.y = Math.min(Ht, e.clientY - r.top); if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.o.moved = 1; }); addEventListener('pointerup', function () { drag = null; }); }
    var rw = innerWidth; addEventListener('resize', function () { if (innerWidth === rw || !B.length) return; rw = innerWidth; setup(); });
    seen(box, setup, '0px 0px -20% 0px');
  })();

  /* ---- a toy's page: turn it round ---- */
  var pose = $('.pose'), tb = $('#turn');
  if (pose && tb) { var im = $$('img', pose), at = 0; tb.addEventListener('click', function () { var nx = (at + 1) % im.length, i = im[nx], go = function () { im[at].hidden = true; i.hidden = false; at = nx; pose.classList.remove('turn'); void pose.offsetWidth; pose.classList.add('turn'); }; if (i.dataset.src) { i.onload = go; i.src = i.dataset.src; delete i.dataset.src; } else go(); }); }

  /* the bar at the bottom leaves the footer alone */
  var dock = $('.dock'), ft = $('.end') || $('.foot'); if (dock && ft && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { dock.classList.toggle('off', e[0].isIntersecting); }, { rootMargin: '0px 0px -30% 0px' }).observe(ft);
})();
