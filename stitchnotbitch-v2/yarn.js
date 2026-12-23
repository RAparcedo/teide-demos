/* The toy that crochets itself. Plain canvas 2D, no library, no 3D engine.
   A toy = solids of revolution covered in V stitches, round by round, the way amigurumi is worked.
   Yarn.draw(design) gives finished pictures; Yarn.Bench animates them stitch by stitch and then stops (idle = nothing). */
(function (w) {
  'use strict';
  var W = 640, H = 760, TILT = .42;
  var YARN = {
    sun: '#f0cf1c', pink: '#dc3f80', red: '#c92f3b', leaf: '#3f7d20', frog: '#7fb87a', blue: '#2f72b4', aqua: '#a8cfe8',
    mauve: '#9f838c', rose: '#f4c4d2', lilac: '#a9a5d2', orange: '#ea8f2b', teal: '#17857e', olive: '#80805f', brown: '#8b5a3a',
    cream: '#f3ecd9', black: '#2d292e', candy: ['#f29ac0', '#f4df6b', '#8fd8c0', '#b9a4e0', '#f7c9a0']
  };
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')'; }
  function shade(c, l) { l = Math.max(0, Math.min(1, l)); // l 0..1, .62 = the yarn's own colour; shadows go warm and deep, lights go creamy
    return l < .62 ? mix(mix(c, [58, 18, 48], .66), c, Math.pow(l / .62, .9)) : mix(c, [255, 250, 236], (l - .62) / .38 * .5);
  }
  function cv(a, b) { var c = document.createElement('canvas'); c.width = a; c.height = b; return c; }

  /* ---- one stitch, painted once per colour, light level and yarn ---- */
  var LV = 11, SP = 44, cache = {};
  function sprite(hex, lv, fuzzy) {
    var key = hex + lv + (fuzzy ? 'f' : ''); if (cache[key]) return cache[key];
    var c = cv(SP, SP), g = c.getContext('2d'), base = rgb(hex), l = .16 + lv / (LV - 1) * .84;
    g.translate(SP / 2, SP / 2);
    if (fuzzy) {                                                       // chenille: a plump velvet bobble
      var gr = g.createRadialGradient(-3, -6, 1, 0, 0, 20);
      gr.addColorStop(0, css(shade(base, Math.min(1, l + .2)))); gr.addColorStop(.6, css(shade(base, l)));
      gr.addColorStop(1, css(shade(base, l - .3), .9)); g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, 19, 15, 0, 0, 7); g.fill();
      for (var i = 0; i < 120; i++) {
        var an = i * 2.4, r = 4 + (i * 7.3) % 15, x = Math.cos(an) * r * 1.12, y = Math.sin(an) * r * .86;
        g.strokeStyle = css(shade(base, Math.max(0, Math.min(1, l + ((i * 37) % 11 - 5) * .045 - (y > 6 ? .12 : 0)))), .8);
        g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an + i % 3 - 1) * 5, y + Math.sin(an + i % 3 - 1) * 5); g.stroke();
      }
    } else {
      for (var s = -1; s <= 1; s += 2) {                                // the two legs of the V
        g.save(); g.translate(s * 8.6, 0); g.rotate(s * .5);
        g.fillStyle = css(shade(base, l - .27)); g.beginPath(); g.ellipse(0, 0, 9.4, 18.6, 0, 0, 7); g.fill();
        var lg = g.createLinearGradient(-8, -3, 8, 3);
        lg.addColorStop(0, css(shade(base, l - .1))); lg.addColorStop(.42, css(shade(base, l + .16))); lg.addColorStop(1, css(shade(base, l - .2)));
        g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, 7.9, 17.2, 0, 0, 7); g.fill();
        g.clip(); g.lineWidth = 1.3;                                    // the twist of the yarn
        for (var k = -4; k <= 4; k++) {
          g.strokeStyle = css(shade(base, l - .24), .55); g.beginPath(); g.moveTo(-9, k * 5.4 + 4 * s); g.quadraticCurveTo(0, k * 5.4, 9, k * 5.4 - 5 * s); g.stroke();
          g.strokeStyle = css(shade(base, l + .26), .32); g.beginPath(); g.moveTo(-9, k * 5.4 + 2 + 4 * s); g.quadraticCurveTo(0, k * 5.4 + 2, 9, k * 5.4 + 2 - 5 * s); g.stroke();
        }
        g.restore();
      }
    }
    return (cache[key] = c);
  }

  /* ---- solids ---- */
  var L = [-.42, -.62, .66];
  // part: {x,y,a,b, r:angle, c:'A'|'B'|'C'|fn(u,v,row,rows)->slot, p:profile(t 0..1)->0..1, z:stitch scale, tilt}
  function solid(ops, part, d) {
    var s = d.st * (part.z || 1), a = part.a, b = part.b, tilt = part.tilt == null ? TILT : part.tilt;
    var ct = Math.cos(tilt), stl = Math.sin(tilt), cr = Math.cos(part.r || 0), sr = Math.sin(part.r || 0);
    var depth = part.d || a, rows = Math.max(4, Math.round(Math.PI * b / s)), n = 0;
    ops.push({ under: part, slot: typeof part.c === 'function' ? part.c(0, 0, rows / 2, rows, .5) : part.c, depth: depth });
    function pt(th, ph) {
      var t = (1 - Math.cos(th)) / 2, k = part.p ? part.p(t) : Math.sin(th);
      var X = k * Math.cos(ph) * a, Y = -Math.cos(th) * b, Z = k * Math.sin(ph) * depth;
      var y2 = Y * ct + Z * stl, z2 = -Y * stl + Z * ct;
      return [X * cr - y2 * sr, X * sr + y2 * cr, z2, X / a, Y / b, Z / depth];
    }
    for (var i = 0; i < rows; i++) {
      var th = (i + .5) / rows * Math.PI, t = (1 - Math.cos(th)) / 2, k = part.p ? part.p(t) : Math.sin(th);
      var m = Math.max(5, Math.round(2 * Math.PI * k * (a + depth) / 2 / s)), dph = 2 * Math.PI / m, dth = Math.PI / rows;
      for (var j = 0; j < m; j++, n++) {
        var ph = (j + (i % 2) * .5 + i * .07) * dph, p0 = pt(th, ph);
        var u = pt(th, ph + dph * .5), u0 = pt(th, ph - dph * .5), v = pt(Math.min(Math.PI, th + dth * .5), ph), v0 = pt(Math.max(0, th - dth * .5), ph);
        var ux = u[0] - u0[0], uy = u[1] - u0[1], uz = u[2] - u0[2], vx = v[0] - v0[0], vy = v[1] - v0[1], vz = v[2] - v0[2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, q = Math.hypot(nx, ny, nz) || 1;
        nx /= q; ny /= q; nz /= q; if (nx * p0[0] + ny * p0[1] + nz * p0[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
        if (nz < .06) continue;
        var li = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), rim = Math.pow(1 - nz, 2) * .16;
        var lum = .31 + li * .62 - rim + (((i * 31 + j * 17) % 7) - 3) * .012;
        ops.push({ x: part.x + p0[0], y: part.y + p0[1], ux: ux, uy: uy, vx: vx, vy: vy, l: lum, row: i, n: n,
          slot: typeof part.c === 'function' ? part.c(p0[3], p0[4], i, rows, p0[5]) : part.c });
      }
    }
  }
  function disc(ops, x, y, r, c, z, a) { return solid(ops, { x: x, y: y, a: r, b: r, d: r * .35, c: c, z: z || .8, r: a || 0, tilt: .1 }, ops.d); }
  function cone(t) { return Math.pow(Math.min(1, t * 1.15), .8) * (t > .93 ? Math.sqrt(Math.max(0, (1 - t) / .07)) : 1); }
  function drop(t) { return Math.pow(Math.sin(Math.PI * Math.pow(t, .72)), .8); }

  /* ---- the animals. Every one of these is an animal Joanna has already made. ---- */
  function sit(o, P, opt) {                                            // the sitting pose most of her toys share
    opt = opt || {}; var foot = opt.foot || 'B', paw = opt.paw || 'B', body = opt.body || 'A', leg = opt.leg || 'A';
    [-1, 1].forEach(function (s) { P({ x: 320 + s * 92, y: 590, a: 48, b: 86, r: s * -.95, c: leg }); });
    P({ x: 320, y: 480, a: opt.bw || 108, b: opt.bh || 128, c: opt.belly || body });
    [-1, 1].forEach(function (s) {
      P({ x: 320 + s * 172, y: 634, a: 60, b: 66, c: foot });
      P({ x: 320 + s * 122, y: 462, a: 36, b: 88, r: s * -.62, c: opt.arm || function (u, v) { return v > .32 ? paw : (opt.sleeve || 'A'); } });
    });
  }
  function belly(u, v, i, n, z) { return z > .5 && u * u / .36 + (v - .08) * (v - .08) / .42 < 1 ? 'B' : 'A'; }
  var S2 = [-1, 1];
  var ANIMALS = {
    bear: function (P, F) {
      S2.forEach(function (s) { P({ x: 320 + s * 98, y: 158, a: 46, b: 46, d: 26, c: 'A' }); P({ x: 320 + s * 98, y: 162, a: 26, b: 26, d: 24, c: 'B', z: .85 }); });
      sit(0, P, { belly: belly }); P({ x: 320, y: 262, a: 138, b: 126, c: 'A' }); P({ x: 320, y: 304, a: 62, b: 48, d: 66, c: 'B', z: .85 });
      F.eyes(262, 378, 254); F.nose(320, 286, 21); F.smile(320, 306, 21);
    },
    bunny: function (P, F) {
      S2.forEach(function (s) { P({ x: 320 + s * 62, y: 112, a: 36, b: 104, d: 20, r: s * .2, c: 'B' }); });
      sit(0, P, {}); P({ x: 320, y: 278, a: 120, b: 120, c: 'A' });
      F.eyes(266, 374, 270, 1); F.nose(320, 304, 13, '#ef9fb6'); F.smile(320, 314, 15);
    },
    cat: function (P, F) {
      P({ x: 452, y: 470, a: 22, b: 96, r: .42, c: function (u, v) { return v < -.4 ? 'B' : 'A'; } });
      S2.forEach(function (s) { P({ x: 320 + s * 84, y: 150, a: 46, b: 56, d: 24, r: s * .34, c: 'A', p: cone }); P({ x: 320 + s * 82, y: 164, a: 24, b: 32, d: 24, r: s * .34, c: 'B', p: cone, z: .8 }); });
      sit(0, P, { belly: belly }); P({ x: 320, y: 266, a: 142, b: 118, c: function (u, v) { return v > .1 ? 'B' : 'A'; } });
      F.eyes(258, 382, 266, 0, 15); F.nose(320, 288, 11, '#d9667f'); F.w(320, 300, 20); F.whisk(320, 288);
    },
    pig: function (P, F) {
      S2.forEach(function (s) { P({ x: 320 + s * 104, y: 158, a: 44, b: 70, d: 22, r: s * .86, c: 'A', p: cone }); });
      sit(0, P, {}); P({ x: 320, y: 262, a: 136, b: 124, c: 'A' }); P({ x: 320, y: 298, a: 50, b: 39, d: 78, c: 'A', z: .8, tilt: .2 });
      F.eyes(260, 380, 246); F.dots(320, 294, 15); F.smile(320, 334, 20);
    },
    sheep: function (P, F) {
      S2.forEach(function (s) { P({ x: 320 + s * 128, y: 252, a: 24, b: 48, d: 18, r: s * -1.15, c: 'B' }); });
      [[-150, 420], [150, 420], [-130, 500], [130, 500]].forEach(function (q) { P({ x: 320 + q[0] * .62, y: q[1] + 26, a: 46, b: 46, c: 'A' }); });
      sit(0, P, { leg: 'B', foot: 'A', sleeve: 'B', paw: 'A' }); P({ x: 320, y: 268, a: 124, b: 122, c: 'B' });
      [-78, -40, 0, 40, 78].forEach(function (x, i) { P({ x: 320 + x, y: 182 + Math.abs(x) * .32, a: 34, b: 32, c: 'A' }); });
      F.eyes(266, 374, 264, 1); F.y(320, 306);
    },
    elephant: function (P, F) {
      S2.forEach(function (s) { P({ x: 320 + s * 150, y: 236, a: 78, b: 92, d: 22, r: s * -.16, c: 'A' }); P({ x: 320 + s * 152, y: 242, a: 50, b: 62, d: 34, r: s * -.16, c: 'B' }); });
      sit(0, P, { paw: 'A', foot: function (u, v, i, n, z) { return z > .35 && u * u + (v - .1) * (v - .1) < .3 ? 'B' : 'A'; } }); P({ x: 320, y: 246, a: 124, b: 122, c: 'A' });
      [[320, 290, 46], [319, 314, 43], [318, 338, 40], [318, 361, 37], [321, 383, 34], [328, 403, 32], [340, 420, 30], [356, 432, 28], [374, 437, 26]].forEach(function (q, i) { P({ x: q[0], y: q[1], a: q[2], b: q[2] * .74, c: 'A', tilt: .3, r: i > 4 ? -(i - 4) * .22 : 0 }); });
      F.eyes(252, 388, 244);
    },
    giraffe: function (P, F) {
      S2.forEach(function (s) { P({ x: 320 + s * 48, y: 124, a: 14, b: 40, r: s * .12, c: 'A' }); P({ x: 320 + s * 53, y: 84, a: 25, b: 25, c: 'B' }); P({ x: 320 + s * 126, y: 200, a: 26, b: 52, d: 16, r: s * 1.05, c: 'A' }); });
      sit(0, P, { bw: 98, belly: function (u, v, i, n, z) { var h = [[-.45, -.3], [.3, -.1], [-.12, .32], [.55, .4]].some(function (q) { return (u - q[0]) * (u - q[0]) + (v - q[1]) * (v - q[1]) < .036; }); return z > 0 && h ? 'B' : 'A'; } });
      P({ x: 320, y: 240, a: 104, b: 112, c: 'A' }); P({ x: 320, y: 302, a: 84, b: 62, d: 96, c: 'B' });
      F.eyes(272, 368, 214); F.dots(320, 296, 26, '#fff8ec'); 
    },
    lion: function (P, F) {
      P({ x: 474, y: 560, a: 13, b: 60, r: .9, c: 'A' }); P({ x: 520, y: 520, a: 30, b: 30, c: 'B' });
      sit(0, P, { foot: 'A', paw: 'A' });
      for (var i = 0; i < 15; i++) { var a = i / 15 * 6.283 + .2; P({ x: 320 + Math.cos(a) * 126, y: 252 + Math.sin(a) * 122, a: 42, b: 42, c: 'B' }); }
      S2.forEach(function (s) { P({ x: 320 + s * 88, y: 156, a: 32, b: 32, d: 20, c: 'A' }); });
      P({ x: 320, y: 258, a: 114, b: 110, c: 'A' });
      F.eyes(276, 364, 242); F.nose(320, 280, 22); F.smile(320, 300, 22);
    },
    frog: function (P, F) {
      sit(0, P, { belly: belly, foot: 'A', paw: 'A' }); P({ x: 320, y: 280, a: 142, b: 98, c: 'A' });
      S2.forEach(function (s) { P({ x: 320 + s * 76, y: 186, a: 50, b: 50, c: 'A' }); P({ x: 320 + s * 76, y: 190, a: 32, b: 32, d: 54, c: 'W', z: .8 }); });
      F.eyes(246, 394, 192, 0, 14); F.wide(320, 306, 82);
    },
    duck: function (P, F) {
      P({ x: 320, y: 138, a: 12, b: 34, r: -.3, c: 'A' }); P({ x: 338, y: 140, a: 11, b: 30, r: .3, c: 'A' });
      S2.forEach(function (s) { P({ x: 320 + s * 82, y: 648, a: 62, b: 34, d: 50, c: 'B', r: s * .12 }); });
      P({ x: 320, y: 500, a: 134, b: 138, c: 'A' });
      S2.forEach(function (s) { P({ x: 320 + s * 138, y: 478, a: 38, b: 92, d: 26, r: s * -.5, c: 'A', p: drop }); });
      P({ x: 320, y: 262, a: 124, b: 118, c: 'A' }); P({ x: 320, y: 296, a: 62, b: 26, d: 84, c: 'B', tilt: .15, z: .85 });
      F.eyes(264, 376, 244);
    }
  };

  /* ---- what she can sew on ---- */
  function extra(P, kind) {
    if (kind === 'bow') { S2.forEach(function (s) { P({ x: 320 + s * 34, y: 378, a: 34, b: 24, d: 18, r: s * .22, c: 'C', z: .8 }); }); P({ x: 320, y: 378, a: 13, b: 14, d: 24, c: 'C', z: .75 }); }
    if (kind === 'flower') { for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283; P({ x: 412 + Math.cos(a) * 24, y: 168 + Math.sin(a) * 24, a: 17, b: 17, d: 12, c: 'C', z: .75 }); } P({ x: 412, y: 168, a: 13, b: 13, d: 16, c: 'Y', z: .7 }); }
    if (kind === 'heart') { P({ x: 303, y: 462, a: 25, b: 25, d: 14, c: 'C', z: .75 }); P({ x: 337, y: 462, a: 25, b: 25, d: 14, c: 'C', z: .75 }); P({ x: 320, y: 482, a: 36, b: 32, d: 16, c: 'C', z: .75, r: Math.PI, p: cone, tilt: .1 }); }
    if (kind === 'scarf') { P({ x: 320, y: 374, a: 92, b: 24, d: 80, c: 'C', tilt: .3 }); P({ x: 366, y: 432, a: 20, b: 58, d: 12, r: -.16, c: 'C' }); }
  }

  function face(g) {
    function dot(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    function ink(w, c) { g.strokeStyle = c || '#1d1719'; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); }
    return {
      eyes: function (x1, x2, y, lash, r) {
        r = r || 13; [x1, x2].forEach(function (x, i) {
          var s = i ? 1 : -1; dot(x, y + 2, r + 2.5, 'rgba(30,10,25,.35)'); dot(x, y, r, '#17120f'); dot(x - r * .34, y - r * .36, r * .3, '#fff'); dot(x + r * .3, y + r * .34, r * .13, 'rgba(255,255,255,.55)');
          if (lash) { ink(3.4); for (var k = 0; k < 3; k++) { var a = -.35 - k * .42; g.moveTo(x + s * Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + s * Math.cos(a) * (r + 11), y + Math.sin(a) * (r + 11)); } g.stroke(); }
        });
      },
      nose: function (x, y, s, c) { g.fillStyle = c || '#1d1719'; g.strokeStyle = g.fillStyle; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s, y - s * .55); g.lineTo(x + s, y - s * .55); g.lineTo(x, y + s * .6); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.6; for (var k = -3; k < 4; k++) { g.beginPath(); g.moveTo(x + k * s * .28, y - s * .6); g.lineTo(x + k * s * .1, y + s * .5); g.stroke(); } },
      smile: function (x, y, s) { ink(4.6); g.moveTo(x, y - 8); g.lineTo(x, y + 6); g.moveTo(x - s, y + 2); g.quadraticCurveTo(x - s * .5, y + 16, x, y + 6); g.quadraticCurveTo(x + s * .5, y + 16, x + s, y + 2); g.stroke(); },
      w: function (x, y, s) { ink(4.6); g.moveTo(x - s, y); g.lineTo(x - s * .5, y + s * .8); g.lineTo(x, y); g.lineTo(x + s * .5, y + s * .8); g.lineTo(x + s, y); g.stroke(); },
      y: function (x, y) { ink(4.6); g.moveTo(x - 20, y - 14); g.lineTo(x, y); g.lineTo(x + 20, y - 14); g.moveTo(x, y); g.lineTo(x, y + 24); g.stroke(); },
      whisk: function (x, y) { ink(3.6); S2.forEach(function (s) { for (var k = -1; k < 2; k++) { g.moveTo(x + s * 92, y + k * 11 + 4); g.lineTo(x + s * 122, y + k * 17); } }); g.stroke(); },
      wide: function (x, y, s) { ink(5); g.moveTo(x - s, y - 8); g.quadraticCurveTo(x, y + 26, x + s, y - 8); g.stroke(); },
      dots: function (x, y, s, c) { S2.forEach(function (k) { g.save(); g.translate(x + k * s, y); g.scale(.7, 1); dot(0, 0, 6.5, c || '#4a2a30'); g.restore(); }); }
    };
  }

  function colour(slot, d, n) {
    var k = slot === 'A' ? d.a : slot === 'B' ? d.b : slot === 'C' ? d.c : null;
    if (slot === 'W') return '#fbf6ea'; if (slot === 'Y') return '#f0cf1c';
    var y = YARN[k] || YARN.cream; return typeof y === 'string' ? y : y[Math.floor(n / 6) % y.length];
  }

  /* the whole toy as a list of steps, plus the finished picture */
  function plan(d) {
    var ops = [], feats = []; d.st = d.yarn === 'plush' ? 20 : 11.5; ops.d = d;
    var P = function (p) { solid(ops, p, d); };
    var rec = {}; Object.keys(face(null)).forEach(function (k) { rec[k] = function () { feats.push([k, arguments]); }; });
    if (d.animal === 'other') ball(ops, d); else { ANIMALS[d.animal](P, rec); if (d.extra && d.extra !== 'none') extra(P, d.extra); }
    return { ops: ops, feats: feats };
  }
  function ball(ops, d) {                                              // «something else»: still a ball of yarn
    var R = 190, x = 320, y = 430; ops.push({ ball: 1 });
    for (var k = 0; k < 6; k++) for (var i = 0; i < 26; i++) ops.push({ strand: 1, k: k, i: i, x: x, y: y, R: R });
  }
  function paint(g, ops, d) {
    var fuzzy = d.yarn === 'plush';
    ops.forEach(function (o) {
      if (o.ball) { var b = rgb(colour('A', d, 0)), gr = g.createRadialGradient(250, 340, 20, 320, 430, 200); gr.addColorStop(0, css(shade(b, .7))); gr.addColorStop(1, css(shade(b, .18))); g.fillStyle = gr; g.beginPath(); g.arc(320, 430, 192, 0, 7); g.fill(); return; }
      if (o.strand) {
        var ang = [.5, -.7, 1.4, -.1, 2.2, .95][o.k], off = (o.i - 12.5) / 13, h = Math.sqrt(1 - off * off), hex = colour('A', d, o.i + o.k * 7), c = rgb(hex);
        g.save(); g.beginPath(); g.arc(o.x, o.y, o.R + 5, 0, 7); g.clip(); g.translate(o.x, o.y); g.rotate(ang); if (Math.abs(off) > .62 && o.k < 5) { g.restore(); return; }
        [[13, .22], [10, .5], [3.4, .86]].forEach(function (q) { g.strokeStyle = css(shade(c, q[1] - Math.abs(off) * .14 + Math.cos(ang) * -off * .12)); g.lineWidth = q[0]; g.beginPath(); g.ellipse(0, off * o.R * .5, o.R * h * 1.0, o.R * .5 * h + 30, 0, .12, 3.02); g.stroke(); });
        g.restore(); return;
      }
      if (o.under) {
        var p = o.under, dk = rgb(colour(o.slot, d, 0));
        g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(p.x + 3, p.y + 9); g.rotate(p.r || 0);     // soft contact shadow on what is already there
        var sg = g.createRadialGradient(0, 0, .72, 0, 0, 1.14); sg.addColorStop(0, 'rgba(35,8,28,.5)'); sg.addColorStop(1, 'rgba(35,8,28,0)');
        g.scale(p.a, p.b); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, 1.14, 0, 7); g.fill(); g.restore();
        g.save(); g.translate(p.x, p.y); g.rotate(p.r || 0); g.fillStyle = css(shade(dk, .26)); g.beginPath();
        var ct = Math.cos(p.tilt == null ? TILT : p.tilt), hb = Math.hypot(p.b * ct, o.depth * Math.sin(p.tilt == null ? TILT : p.tilt));
        if (p.p) { for (var q = -24; q <= 24; q++) { var th = Math.abs(q) / 24 * Math.PI, tt = (1 - Math.cos(th)) / 2; g.lineTo((q < 0 ? -1 : 1) * p.p(tt) * p.a * .98, -Math.cos(th) * p.b * ct); } g.closePath(); }
        else g.ellipse(0, 0, p.a * .985, hb * .985, 0, 0, 7);
        g.fill(); g.restore(); return;
      }
      var lv = Math.max(0, Math.min(LV - 1, Math.round((o.l - .16) / .84 * (LV - 1)))), sp = sprite(colour(o.slot, d, o.n), lv, fuzzy), kx = (fuzzy ? 1.6 : 1.2) / SP, ky = (fuzzy ? 1.9 : 1.62) / SP;
      g.save(); g.transform(o.ux * kx, o.uy * kx, o.vx * ky, o.vy * ky, o.x, o.y); g.drawImage(sp, -SP / 2, -SP / 2); g.restore();
    });
  }
  function draw(d, scale) {
    d = Object.assign({ animal: 'bear', a: 'rose', b: 'cream', c: 'pink', extra: 'none', yarn: 'cotton' }, d);
    var pl = plan(d), body = cv(W * scale, H * scale), g = body.getContext('2d'); g.scale(scale, scale); paint(g, pl.ops, d);
    var full = cv(W * scale, H * scale), f = full.getContext('2d'); f.drawImage(body, 0, 0); f.scale(scale, scale); feats(f, pl.feats);
    return { body: body, full: full, plan: pl, d: d, stitches: pl.ops.filter(function (o) { return o.ux != null; }).length };
  }
  function feats(g, list) { var F = face(g); list.forEach(function (x) { F[x[0]].apply(null, x[1]); }); }

  /* ---- the bench: shows a toy being made, then rests ---- */
  function Bench(canvas, opt) {
    var g = canvas.getContext('2d'), scale = opt.scale || 1, run = 0, cur = null, still = opt.still;
    canvas.width = W * scale; canvas.height = H * scale;
    this.make = function (d, how) {                                   // how: 'new' stitch by stitch · 'recolour' top to bottom · 'now'
      var t = draw(d, scale), my = ++run, st = t.plan.ops.filter(function (o) { return o.ux != null || o.strand; });
      if (still || how === 'now' || document.hidden) { g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(t.full, 0, 0); cur = t; opt.done && opt.done(t); return t; }
      if (how === 'recolour') st = st.slice().sort(function (p, q) { return (p.y - q.y) || (p.x - q.x); }); else g.clearRect(0, 0, canvas.width, canvas.height);
      var dur = how === 'recolour' ? 950 : 2500, t0 = 0, i = 0, pad = (d.yarn === 'plush' ? 22 : 14) * scale;
      opt.start && opt.start(t);
      function step(now) {
        if (my !== run) return; if (!t0) t0 = now; var k = Math.min(1, (now - t0) / dur), e = how === 'recolour' ? k : k * k * (3 - 2 * k) * .35 + k * .65, to = Math.floor(e * st.length), o;
        for (; i < to; i++) { o = st[i]; if (o.strand) continue; var sx = Math.max(0, o.x * scale - pad), sy = Math.max(0, o.y * scale - pad); g.clearRect(sx, sy, pad * 2, pad * 2); g.drawImage(t.body, sx, sy, pad * 2, pad * 2, sx, sy, pad * 2, pad * 2); }
        if (st[0] && st[0].strand) { g.save(); g.beginPath(); g.rect(0, canvas.height * (1 - k), canvas.width, canvas.height * k); g.clip(); g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(t.body, 0, 0); g.restore(); }
        if (o && opt.tick) opt.tick(o.x / W, o.y / H, i, st.length, t);
        if (k < 1) return requestAnimationFrame(step);
        g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(t.full, 0, 0); cur = t; opt.done && opt.done(t);
      }
      requestAnimationFrame(step); return t;
    };
    this.stop = function () { run++; if (cur) { g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(cur.full, 0, 0); } };
  }
  w.Yarn = { YARN: YARN, animals: Object.keys(ANIMALS), draw: draw, sprite: sprite, Bench: Bench, W: W, H: H };
})(window);
