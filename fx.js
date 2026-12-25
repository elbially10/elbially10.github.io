/* Shared animated PS4-themed background for inner pages. ES5 for old WebKit. */
(function () {
  var cv = document.getElementById('fx');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, t0 = 0, running = true;
  var raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame ||
            function (f) { return setTimeout(function () { f(new Date().getTime()); }, 33); };

  var small = (window.innerWidth || 1000) < 700;
  var _skinPal = { blue:['#4fe0a8','#ff5d73','#5fb0ff','#ff94d4'], red:['#ff5d73','#ff9b54','#ff2e55','#ffd166'], green:['#4fe0a8','#8dff9e','#22c55e','#bbf7d0'] };
  var _skinNow = 'blue'; try { _skinNow = localStorage.getItem('ps4_skin') || 'blue'; } catch (eSk) {}
  var COLORS = _skinPal[_skinNow] || _skinPal.blue;
  var syms = [], dust = [], streaks = [];
  var NS = small ? 9 : 16, ND = small ? 34 : 70, NK = 3;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    W = window.innerWidth || document.documentElement.clientWidth;
    H = window.innerHeight || document.documentElement.clientHeight;
    cv.width = W; cv.height = H;
  }

  function mkSym(initial) {
    return { k: Math.floor(Math.random() * 4), x: rnd(0, W), y: initial ? rnd(0, H) : H + 60,
             s: rnd(14, 34), vy: rnd(10, 26), vx: rnd(-6, 6), r: rnd(0, 6.28), vr: rnd(-.5, .5),
             a: rnd(.14, .34), ph: rnd(0, 6.28) };
  }
  function mkDust(initial) {
    return { x: rnd(0, W), y: initial ? rnd(0, H) : H + 5, r: rnd(.6, 2.2), vy: rnd(8, 34),
             vx: rnd(-5, 5), a: rnd(.2, .7), ph: rnd(0, 6.28) };
  }
  function mkStreak() {
    return { x: rnd(-W, 0), y: rnd(0, H * .8), len: rnd(180, 420), v: rnd(380, 720), a: rnd(.18, .4), wait: rnd(0, 6) };
  }

  function drawSym(s, tt) {
    var c = COLORS[s.k], pulse = .75 + .25 * Math.sin(tt * 1.4 + s.ph);
    ctx.save();
    ctx.translate(s.x, s.y); ctx.rotate(s.r);
    ctx.globalAlpha = s.a * pulse;
    ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = c; ctx.shadowBlur = 14;
    var r = s.s;
    ctx.beginPath();
    if (s.k === 0) {
      ctx.moveTo(0, -r); ctx.lineTo(r * .9, r * .7); ctx.lineTo(-r * .9, r * .7); ctx.closePath();
    } else if (s.k === 1) {
      ctx.arc(0, 0, r * .85, 0, 6.2832, false);
    } else if (s.k === 2) {
      ctx.moveTo(-r * .8, -r * .8); ctx.lineTo(r * .8, r * .8);
      ctx.moveTo(r * .8, -r * .8); ctx.lineTo(-r * .8, r * .8);
    } else {
      ctx.rect(-r * .75, -r * .75, r * 1.5, r * 1.5);
    }
    ctx.stroke();
    ctx.restore();
  }

  function frame(now) {
    if (!running) return;
    if (!t0) t0 = now;
    var tt = (now - t0) / 1000, dt = Math.min(.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    var i, s, d, k;
    ctx.clearRect(0, 0, W, H);

    var g1 = .10 + .06 * Math.sin(tt * .9);
    var gr = ctx.createRadialGradient(W * .18, H * .45, 10, W * .18, H * .45, Math.max(W, H) * .45);
    gr.addColorStop(0, 'rgba(30,110,255,' + (g1 * 2) + ')'); gr.addColorStop(1, 'rgba(30,110,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    var g2 = .08 + .05 * Math.sin(tt * 1.2 + 2);
    var gr2 = ctx.createRadialGradient(W * .85, H * .25, 10, W * .85, H * .25, Math.max(W, H) * .35);
    gr2.addColorStop(0, 'rgba(90,170,255,' + (g2 * 2) + ')'); gr2.addColorStop(1, 'rgba(90,170,255,0)');
    ctx.fillStyle = gr2; ctx.fillRect(0, 0, W, H);

    for (i = 0; i < streaks.length; i++) {
      k = streaks[i];
      if (k.wait > 0) { k.wait -= dt; continue; }
      k.x += k.v * dt; k.y -= k.v * .12 * dt;
      var lg = ctx.createLinearGradient(k.x - k.len, k.y + k.len * .12, k.x, k.y);
      lg.addColorStop(0, 'rgba(120,190,255,0)'); lg.addColorStop(1, 'rgba(170,215,255,' + k.a + ')');
      ctx.strokeStyle = lg; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(k.x - k.len, k.y + k.len * .12); ctx.lineTo(k.x, k.y); ctx.stroke();
      if (k.x - k.len > W) { streaks[i] = mkStreak(); streaks[i].x = -rnd(50, 300); streaks[i].wait = rnd(2, 7); }
    }

    for (i = 0; i < dust.length; i++) {
      d = dust[i];
      d.y -= d.vy * dt; d.x += (d.vx + Math.sin(tt + d.ph) * 6) * dt;
      if (d.y < -6) { dust[i] = mkDust(false); continue; }
      ctx.globalAlpha = d.a * (.6 + .4 * Math.sin(tt * 2 + d.ph));
      ctx.fillStyle = '#9fd0ff';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832, false); ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (i = 0; i < syms.length; i++) {
      s = syms[i];
      s.y -= s.vy * dt; s.x += s.vx * dt; s.r += s.vr * dt;
      if (s.y < -60) { syms[i] = mkSym(false); continue; }
      drawSym(s, tt);
    }
    raf(frame);
  }

  function init() {
    resize();
    var i;
    syms = []; dust = []; streaks = [];
    for (i = 0; i < NS; i++) syms.push(mkSym(true));
    for (i = 0; i < ND; i++) dust.push(mkDust(true));
    for (i = 0; i < NK; i++) { var k = mkStreak(); k.wait = rnd(0, 5); streaks.push(k); }
  }

  init();
  window.addEventListener('resize', function () { resize(); }, false);
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) { frame.last = 0; raf(frame); }
  }, false);
  raf(frame);
})();
