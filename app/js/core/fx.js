/* Golevo — FX: tiny WebAudio sounds + canvas confetti. No dependencies. */
(function () {
  var fx = window.ARENA.fx = window.ARENA.fx || {};
  var ctx = null;

  function audio() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  function tone(freq, dur, type, vol, delay) {
    var c = audio();
    if (!c) return;
    try {
      var t = c.currentTime + (delay || 0);
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }

  fx.click = function () { tone(500, 0.05, 'triangle', 0.08); };
  fx.correct = function () { tone(660, 0.12, 'triangle', 0.14); tone(880, 0.18, 'triangle', 0.14, 0.09); };
  fx.wrong = function () { tone(220, 0.25, 'sawtooth', 0.08); };
  fx.goal = function () { tone(523, 0.1, 'triangle', 0.15); tone(659, 0.1, 'triangle', 0.15, 0.1); tone(784, 0.2, 'triangle', 0.16, 0.2); };
  fx.win = function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.16, i * 0.12); }); };

  fx.confetti = function (count) {
    count = count || 120;
    var cnv = document.getElementById('fx-confetti');
    if (!cnv) {
      cnv = document.createElement('canvas');
      cnv.id = 'fx-confetti';
      document.body.appendChild(cnv);
    }
    var W = cnv.width = window.innerWidth;
    var H = cnv.height = window.innerHeight;
    var g = cnv.getContext('2d');
    var colors = ['#22d3ee', '#38bdf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#f472b6'];
    var parts = [];
    for (var i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * W,
        y: -20 - Math.random() * H * 0.5,
        vx: (Math.random() - 0.5) * 6,
        vy: 2.5 + Math.random() * 4,
        s: 6 + Math.random() * 9,
        c: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3
      });
    }
    var frames = 0;
    (function loop() {
      g.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r);
        g.fillStyle = p.c;
        g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
        g.restore();
      });
      frames++;
      if (frames < 200) { requestAnimationFrame(loop); }
      else { g.clearRect(0, 0, W, H); cnv.remove(); }
    })();
  };
})();
