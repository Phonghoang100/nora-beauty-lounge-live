/* Halo Water: a ring of water gliding up and down the hair */
(function () {
  "use strict";
  var canvas = document.querySelector(".hol-halo__art");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 400, H = 500, CX = 200, raf = 0;

  /* Fixed pseudo-random so the hair looks the same on every visit */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var tones = ["#3B2417", "#4E3020", "#694230", "#8A5C3E", "#B4875C"];
  var strands = [];
  for (var i = 0; i < 230; i++) {
    strands.push({
      u: rnd(i) * 2 - 1,
      end: 400 + rnd(i + 500) * 75,
      wave: (rnd(i + 900) - 0.5) * 18,
      tone: tones[Math.floor(Math.pow(rnd(i + 1300), 1.6) * tones.length)],
      w: 0.8 + rnd(i + 1700) * 1.3
    });
  }

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cw = canvas.clientWidth || W;
    canvas.width = cw * dpr;
    canvas.height = cw * (H / W) * dpr;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }

  function hair() {
    strands.forEach(function (s) {
      var u = s.u;
      ctx.beginPath();
      ctx.moveTo(CX + u * 34, 62 + u * u * 22);
      ctx.bezierCurveTo(CX + u * 90, 46 + u * u * 62, CX + u * 98, 175, CX + u * 82 + s.wave, 270);
      ctx.bezierCurveTo(CX + u * 70 - s.wave, 330, CX + u * 96 + s.wave, 375, CX + u * 76, s.end - Math.abs(u) * 30);
      ctx.strokeStyle = s.tone;
      ctx.lineWidth = s.w;
      ctx.stroke();
    });
  }

  /* One half of the ring: the back half is drawn behind the hair */
  function ring(y, t, hue, front) {
    var rx = 142, ry = 36, from = front ? 0 : Math.PI;

    ctx.setLineDash([14, 7]);
    ctx.lineDashOffset = -t * 0.06;
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = "hsla(" + hue + ",90%,82%," + (front ? 0.85 : 0.45) + ")";
    for (var k = 1; k < 20; k++) {
      var a = from + (k / 20) * Math.PI;
      var x0 = CX + rx * Math.cos(a), y0 = y + ry * Math.sin(a);
      var x1 = CX + 70 * Math.cos(a), y1 = y + 48 + 12 * Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) / 2, y0 + 4, x1, y1);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.ellipse(CX, y, rx, ry, 0, from, from + Math.PI);
    ctx.shadowColor = "hsl(" + hue + ",95%,65%)";
    ctx.shadowBlur = 24;
    ctx.strokeStyle = front ? "#D4AF37" : "#8F7526";
    ctx.lineWidth = front ? 9 : 7;
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (front) {
      ctx.beginPath();
      ctx.ellipse(CX, y - 2, rx, ry, 0, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = "rgba(255,243,205,.8)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function frame(t) {
    var glide = (1 - Math.cos((t / 7000) * Math.PI * 2)) / 2;
    var y = 105 + glide * 270;
    var hue = 170 + 45 * Math.cos((t / 9000) * Math.PI * 2);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";

    var glow = ctx.createRadialGradient(CX, y, 20, CX, y, 190);
    glow.addColorStop(0, "hsla(" + hue + ",90%,65%,.32)");
    glow.addColorStop(1, "hsla(" + hue + ",90%,65%,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ring(y, t, hue, false);
    hair();

    /* Wet shine on the hair where the water meets it */
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    var wet = ctx.createLinearGradient(0, y, 0, y + 110);
    wet.addColorStop(0, "hsla(" + hue + ",85%,85%,0)");
    wet.addColorStop(0.4, "hsla(" + hue + ",85%,85%,.35)");
    wet.addColorStop(1, "hsla(" + hue + ",85%,85%,0)");
    ctx.fillStyle = wet;
    ctx.fillRect(CX - 105, y, 210, 110);
    ctx.restore();

    ring(y, t, hue, true);

    /* Falling droplets */
    ctx.fillStyle = "hsla(" + hue + ",90%,86%,.8)";
    for (var d = 0; d < 26; d++) {
      var p = (t / 900 + rnd(d + 40)) % 1;
      ctx.beginPath();
      ctx.arc(CX + (rnd(d + 80) * 2 - 1) * 92, y + 50 + p * p * 90, 1.8 * (1 - p), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(t) { if (!document.documentElement.classList.contains("motion-off")) frame(t); raf = requestAnimationFrame(loop); }
  function start() { if (!raf && !calm) raf = requestAnimationFrame(loop); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  size();
  frame(2300);
  window.addEventListener("resize", function () { size(); frame(2300); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) start(); else stop(); }).observe(canvas);
  } else {
    start();
  }
})();
