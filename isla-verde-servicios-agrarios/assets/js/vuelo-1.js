/* Isla Verde: the grass over the garden photo and the bee that flies home. Loaded by the page once it is in (page.template.html); build_page.py copies this file to
   site/assets/js/vuelo-1.js. Changed it after a deploy? Raise the number there, in the template and here: Pages caches by address. */
(function () {
	var d = document, W = window, root = d.documentElement, mown = true;
	var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
	W.ivLook = W.ivLook || function () {};

	/* ---- the garden: six rows of tall drawn grass over their photo, far to near. The scroll says how far the mowing has got (goal) and it
	   follows at its own speed, one row to the right, the next to the left; a finger or the mouse cuts wherever it goes. Cut stays cut
	   until the visitor is back above the photo. A few tufts are drawn once and reused, so a frame is only small picture copies. */
	(function () {
		var ph = $('#jardines .job-ph'), cv = d.createElement('canvas'), cx = cv.getContext && cv.getContext('2d'); if (!cx) return;
		var ROWS = [[.47, .34], [.58, .36], [.69, .39], [.8, .43], [.92, .47], [1.05, .52]], N = ROWS.length;
		var w = 0, h = 0, q = 1, tufts = [], bits = [], art = [], pos = 0, goal = 0, raf = 0, last = 0, live = false, busy = false, left = 0;
		var G = [['#3f5218', '#4f6620', '#617b28'], ['#4a601c', '#5f7a25', '#76932f'], ['#587320', '#6f8d28', '#8aa838']], seed = 7;
		function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
		cv.className = 'hierba'; cv.setAttribute('aria-hidden', 'true');
		function blade(c, x, base, len, lean, wd, fill, lw) {
			c.beginPath(); c.moveTo(x - wd / 2, base); c.quadraticCurveTo(x - wd / 2 + lean * .25, base - len * .6, x + lean, base - len);
			c.quadraticCurveTo(x + wd / 2 + lean * .32, base - len * .52, x + wd / 2, base); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = '#2b2a12'; c.stroke();
		}
		/* one tuft: nine blades, sometimes a dry one or a seed head. Drawn 100 wide, 160 high, three tones (far, middle, near) */
		function tuft(tone, kind, k) {
			var c = d.createElement('canvas'), g, i, n = 9, o = [0, 8, 1, 7, 2, 6, 3, 5, 4]; c.width = Math.ceil(100 * k); c.height = Math.ceil(160 * k); g = c.getContext('2d'); g.scale(k, k); g.lineJoin = 'round';
			if (kind % 3 === 0) { var sx = 40 + rnd() * 20, sl = kind % 2 ? 12 : -12; g.beginPath(); g.moveTo(50, 160); g.quadraticCurveTo(50 + sl * .2, 80, sx + sl, 14); g.lineWidth = 2; g.strokeStyle = '#2b2a12'; g.stroke();
				for (i = 0; i < 5; i++) { g.beginPath(); g.ellipse(sx + sl * (1 - i * .09) + (i % 2 ? 4 : -4), 12 + i * 8, 3.4, 6.5, (i % 2 ? .5 : -.5), 0, 7); g.fillStyle = '#c5a86d'; g.fill(); g.lineWidth = 1.4; g.stroke(); } }
			for (i = 0; i < n; i++) { var j = o[i], f = (j - 4) / 4; blade(g, 50 + f * 26, 160, 92 + (1 - Math.abs(f)) * 44 + rnd() * 18, f * 22 + (rnd() - .5) * 16, 13, kind % 4 === 1 && j === 2 ? '#b99b62' : G[tone][(j + kind) % 3], 1.8); }
			return c;
		}
		/* the 18 tufts are drawn one at a time between frames, and again only if the photo changes size */
		function paint(then) { if (art.length > 17) return then(); var t = Math.floor(art.length / 6); art.push(tuft(t, art.length % 6, Math.max(.5, h * ROWS[2 * t + 1][1] / 160 * q))); setTimeout(function () { paint(then); }, 0); }
		function plant() {
			seed = 11; tufts = []; bits = [];
			ROWS.forEach(function (r, n) { var th = h * r[1], tw = th * .625, step = tw * .4;
				for (var x = -step * .4; x < w + step; x += step) tufts.push({ r: n, x: x + (rnd() - .5) * step * .5, y: h * r[0] + (rnd() - .5) * h * .02, w: tw, h: th * (.86 + rnd() * .28), a: art[(n >> 1) * 6 + Math.floor(rnd() * 6)], c: 0, s: 1 }); });
			left = tufts.length;
		}
		function cut(u, dir, now) { if (u.c) return; u.c = now; u.s = dir; left--;
			for (var i = 0; i < 2 && bits.length < 90; i++) bits.push({ x: u.x + (rnd() - .5) * u.w * .5, y: u.y - u.h * (.25 + rnd() * .5), vx: dir * (40 + rnd() * 150) * h / 340, vy: -(60 + rnd() * 170) * h / 340, a: rnd() * 6, va: (rnd() - .5) * 14, l: u.h * .1, t: now, f: G[u.r >> 1][i + 1] }); }
		function draw(now) {
			var i, u, e; cx.setTransform(q, 0, 0, q, 0, 0); cx.clearRect(0, 0, w, h);
			for (i = 0; i < tufts.length; i++) { u = tufts[i]; e = u.c ? (now - u.c) / 420 : 0; if (e >= 1) continue;
				if (!e) { cx.setTransform(q, 0, 0, q, 0, 0); cx.drawImage(u.a, u.x - u.w / 2, u.y - u.h, u.w, u.h); }
				else { var z = u.s * e * e * 1.25, co = Math.cos(z), si = Math.sin(z), sy = 1 - e * .55; cx.globalAlpha = 1 - e * e;
					cx.setTransform(q * co, q * si, -q * si * sy, q * co * sy, q * (u.x + u.s * e * u.w * .3), q * (u.y - Math.sin(e * 3.1) * u.h * .12)); cx.drawImage(u.a, -u.w / 2, -u.h, u.w, u.h); cx.globalAlpha = 1; } }
			cx.setTransform(q, 0, 0, q, 0, 0); cx.lineWidth = 1.2; cx.strokeStyle = '#2b2a12';
			bits = bits.filter(function (b) { var s = (now - b.t) / 1000; if (s > .8) return false; cx.save(); cx.globalAlpha = Math.min(1, (0.8 - s) * 4); cx.translate(b.x + b.vx * s, b.y + b.vy * s + 330 * h / 340 * s * s); cx.rotate(b.a + b.va * s);
				cx.beginPath(); cx.ellipse(0, 0, b.l, b.l * .22, 0, 0, 7); cx.fillStyle = b.f; cx.fill(); cx.stroke(); cx.restore(); return true; });
		}
		function step(now) {
			raf = 0; var dt = Math.min(50, now - (last || now)) / 1000; last = now;
			if (pos < goal) { pos = Math.min(goal, pos + dt * (3.4 + (goal - pos) * 2.2)); var n = Math.min(N - 1, Math.floor(pos)), f = pos >= N ? 1 : pos - n;
				tufts.forEach(function (u) { if (!u.c && (u.r < n || (u.r === n && (n % 2 ? 1 - f <= u.x / w : f >= u.x / w)))) cut(u, u.r % 2 ? -1 : 1, now); }); if (pos >= N) tufts.forEach(function (u) { cut(u, 1, now); }); }
			var more = pos < goal || bits.length || tufts.some(function (u) { return u.c && now - u.c < 420; });
			draw(now); if (left < tufts.length * .62) ph.classList.add('corta');
			if (more) raf = requestAnimationFrame(step); else { last = 0; if (!left) { live = false; cv.style.display = 'none'; ph.classList.remove('alta'); mown = true; W.ivLook(); } }
		}
		function go() { if (live && !raf) raf = requestAnimationFrame(step); }
		function grow(to) {
			if (busy) return; busy = true; var a = ph.clientWidth, b = ph.clientHeight, k = Math.min(2, W.devicePixelRatio || 1);
			if (a !== w || b !== h || k !== q) { w = a; h = b; q = k; art = []; seed = 7; cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
			paint(function () { busy = false; if (!to && ph.getBoundingClientRect().top < W.innerHeight * .8) return;                       /* too late to cover a photo already being looked at */
				plant(); pos = goal = to || 0; live = true; mown = false; last = 0; cv.style.display = ''; ph.classList.add('alta'); ph.classList.remove('corta'); draw(performance.now()); read(); });
		}
		function read() {
			var r = ph.getBoundingClientRect(), vh = W.innerHeight, a = vh * .68, b = Math.max(70, (vh - r.height) / 2) + vh * .1;
			if (r.top > vh && !live) { grow(); return; }                                      /* back above it: it has grown again */
			if (!live) return;
			if (r.bottom < 0) { tufts.forEach(function (u) { if (!u.c) { u.c = 1; left--; } }); bits = []; pos = goal = N; go(); return; }     /* jumped past it */
			var g = Math.max(0, Math.min(1, (a - r.top) / (a - b))) * N; if (g > goal) { goal = g; go(); }
		}
		cv.style.display = 'none'; ph.insertBefore(cv, $('.siega')); if (ph.getBoundingClientRect().top > 0) grow();
		var tick = 0; W.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; read(); }); }, { passive: true });
		cv.addEventListener('pointermove', function (x) { if (!live) return; var r = cv.getBoundingClientRect(), px = x.clientX - r.left, py = x.clientY - r.top, now = performance.now(), hit = false;
			tufts.forEach(function (u) { if (!u.c && Math.abs(u.x - px) < u.w * .42 && py < u.y + 8 && py > u.y - u.h) { cut(u, x.movementX < 0 ? -1 : 1, now); hit = true; } }); if (hit) go(); });
		var lw = w; W.addEventListener('resize', function () { if (ph.clientWidth !== lw) { lw = ph.clientWidth; if (live) grow(goal); } });
	})();

	/* ---- the bee comes home. One landing place per section, in page order; the last one in view (above 78 % of the screen; the
	   seal later, so it has time on the map) is where it wants to be.
	   Flights run on time, not on the scroll, so it never hangs over the text when the visitor stops; landed, it is part of the page. */
	(function () {
		var sky = d.createElement('div'), bee = d.createElement('div'), sello = $('#sello'), dots = [], di = 0, i, big = 0;
		sky.className = 'vuelo'; sky.setAttribute('aria-hidden', 'true'); bee.className = 'guia'; bee.innerHTML = '<i></i><i></i><i></i>';
		for (i = 0; i < 44; i++) sky.appendChild(dots[i] = d.createElement('s')); sky.appendChild(bee); d.body.appendChild(sky); sello.classList.add('espera');
		function at(el, fx, fy, dx, dy, a, s) { var r = el.getBoundingClientRect(); return { x: r.left + r.width * fx + (dx || 0) * big, y: r.top + r.height * fy + W.scrollY + (dy || 0) * big, a: a || 0, s: s || 1 }; }
		var UP = -.318, small = function () { return W.innerWidth < 900; };           /* UP: how far its middle is above what it stands on */
		var plant = function () { var row = $('.fila:last-child'), best = null, m = 1e9; if (!row.classList.contains('wet')) return null; $$('i', row).forEach(function (n) { var r = n.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - W.innerWidth * .4); if (k < m) { m = k; best = n; } }); return at(best, .5, .1, 0, -.2, 6); };
		var spots = [
			function () { return at($('.walkin .lk-voice'), small() ? .8 : .7, 0, 0, UP); },
			function () { return mown ? at($('#jardines .job-ph'), .105, .73, 0, 0, -14) : null; },
			function () { var r = $('#llave').getBoundingClientRect(), k = $('#llave svg').clientWidth / 2; return { x: r.right - k, y: r.top + W.scrollY + 2 + UP * big, a: 0, s: 1 }; },
			plant,
			function () { var s = $('[data-lk-send]'), k = s.offsetParent && at(s, .88, 0, 0, UP * .85, 0, .85); return k && k.y < W.scrollY + W.innerHeight * .78 ? k : at($('.card'), small() ? .88 : .84, 0, 0, UP); },
			function () { return at($('.lk-map-pin circle:not(.lk-map-ring)'), .5, .5, .5, -.42, 18); },
			function () { var k = at($('.lk-seal circle'), .5, .5, 0, UP); k.y -= $('.lk-seal').offsetWidth * .488; return k; },
			function () { return at(sello, .5, .508, 0, 0, 0, sello.clientWidth * .656 / big); }];
		var HOME = spots.length - 1, now = -1, cur = null, fly = null, raf = 0, side = 1, zones = [];
		function put(x, y, a, s) { cur = { x: x, y: y, a: a, s: s }; bee.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + a.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')'; }
		function land(n, q) { bee.classList.remove('vuela'); fly = null; if (n < 0) { bee.style.visibility = 'hidden'; cur = null; return; } put(q.x, q.y, q.a, q.s); if (n === HOME) { sello.classList.add('on', 'en'); bee.style.visibility = 'hidden'; } else bee.style.visibility = 'visible'; }
		function dot(x, y) { var s = dots[di = (di + 1) % dots.length], z = zones.some(function (k) { return y >= k[0] && y < k[1]; }); s.className = z ? 'cl' : ''; s.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; if (s.animate) s.animate([{ opacity: .85 }, { opacity: .85, offset: .5 }, { opacity: 0 }], { duration: 1300 }); }
		function go(n, q) {
			var y0 = W.scrollY, vh = W.innerHeight, vw = W.innerWidth, from = cur || { x: vw * .5, y: y0 - big, a: 180, s: 1 }, to = q || { x: vw * (from.x > vw / 2 ? .3 : .7), y: y0 - big * 1.4, a: 0, s: 1 };
			if (now === HOME) sello.classList.remove('en');
			now = n; if (to.y < y0 + 20 && q) { cancelAnimationFrame(raf); raf = 0; land(n, q); return; }                              /* already behind the visitor */
			if (from.y < y0 - big) from = { x: Math.max(vw * .2, Math.min(vw * .8, from.x)), y: y0 - big, a: 180, s: 1 }; else if (from.y > y0 + vh + big) from = { x: from.x, y: y0 + vh + big, a: 0, s: 1 };
			side = to.x > vw / 2 ? -1 : 1; var D = Math.hypot(to.x - from.x, to.y - from.y), m = big * .6, X = function (x) { return Math.max(m, Math.min(vw - m, x)); };
			zones = $$('main .dark, .hero, .lk-voice').map(function (z) { var r = z.getBoundingClientRect(); return [r.top + y0, r.bottom + y0]; });
			fly = { n: n, a: from, b: to, p: { x: X(from.x + side * vw * (small() ? .5 : .28)), y: from.y + (to.y - from.y) * .3 }, r: { x: X(to.x + side * vw * (small() ? .42 : .2)), y: to.y - Math.min(vh * .22, D * .4) }, R: D > big * 3 ? big * .62 : 0, t: 0, d: Math.max(1000, Math.min(1900, 850 + D * .9)), o: 0, h: from.a, lx: from.x, ly: from.y };
			bee.style.visibility = 'visible'; bee.classList.add('vuela'); if (!raf) raf = requestAnimationFrame(step);
		}
		function step(now2) {
			raf = 0; var f = fly; if (!f) return; var dt = Math.min(50, now2 - (f.o || now2)); f.o = now2; f.t = Math.min(1, f.t + dt / f.d);
			var t = f.t < .5 ? 2 * f.t * f.t : 1 - Math.pow(1 - f.t, 2) * 2, k = 1 - t, c = Math.max(0, Math.min(1, (f.t - .28) / .4)), th = c * c * (3 - 2 * c) * 6.2832;
			var x = k * k * k * f.a.x + 3 * k * k * t * f.p.x + 3 * k * t * t * f.r.x + t * t * t * f.b.x + side * f.R * Math.sin(th), y = k * k * k * f.a.y + 3 * k * k * t * f.p.y + 3 * k * t * t * f.r.y + t * t * t * f.b.y - f.R * (1 - Math.cos(th));
			var vx = x - cur0(f).x, vy = y - cur0(f).y, want = Math.hypot(vx, vy) > .4 ? Math.atan2(vy, vx) * 57.296 + 90 : f.h, e = Math.max(0, (f.t - .74) / .26), dif;
			if (e) want = f.b.a; dif = ((want - f.h) % 360 + 540) % 360 - 180; f.h += dif * Math.min(1, dt / (e ? 95 : 70)); f.px = x; f.py = y;
			put(x, y, f.t === 1 ? f.b.a : f.h, f.a.s + (f.b.s - f.a.s) * t);
			if (Math.hypot(x - f.lx, y - f.ly) > 15 && f.t < .93) { dot(x, y); f.lx = x; f.ly = y; }
			if (f.t < 1) raf = requestAnimationFrame(step); else { land(f.n, f.n < 0 ? null : f.b); look(); }
		}
		function cur0(f) { return f.px == null ? f.a : { x: f.px, y: f.py }; }
		function look() {
			var y0 = W.scrollY, vh = W.innerHeight, n = -1, q = null, end = y0 + vh > root.scrollHeight - 8; big = bee.offsetWidth;
			if (y0 > vh * .4) spots.forEach(function (s, j) { var k = s(); if (k && (k.y < y0 + vh * (j === 6 && small() ? .58 : .78) || (end && j === HOME))) { n = j; q = k; } });
			if (n !== now) { if (n >= 0 || cur) go(n, q); }
			else if (q && !fly) { if (Math.abs(q.x - cur.x) + Math.abs(q.y - cur.y) > 3) { if (n === 4 && Math.abs(q.y - cur.y) > 40) go(n, q); else land(n, q); } }
			else if (q && fly) fly.b = q;
		}
		W.ivLook = look;
		var tick = 0, ask = function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; look(); }); };
		W.addEventListener('scroll', ask, { passive: true }); new ResizeObserver(ask).observe(d.body); $('.card').addEventListener('click', function () { setTimeout(ask, 60); });
		/* the logo is never left unfinished, whatever happens to the bee */
		new IntersectionObserver(function (es, o) { if (es[es.length - 1].isIntersecting) { o.disconnect(); setTimeout(function () { if (!sello.classList.contains('on')) sello.classList.add('on', 'en'); }, 4500); } }).observe(sello);
		ask();
	})();
})();
