/* Holiday head spa page: water ripple, flowing line, mobile booking bar */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = document.querySelector(".hol-hero");
  var canvas = document.querySelector(".hol-water");
  var flow = document.querySelector(".hol-flow");
  var bar = document.querySelector(".hol-bar");

  function onScroll() {
    if (bar && hero) bar.classList.toggle("is-on", hero.getBoundingClientRect().bottom < 80);
    if (flow && !calm) {
      var r = flow.getBoundingClientRect();
      var p = (window.innerHeight * 0.75 - r.top) / r.height;
      flow.style.setProperty("--flow", Math.max(0, Math.min(1, p)));
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var rings = [], w = 0, h = 0, raf = 0, timer = 0, last = 0, visible = true;

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (calm) still();
  }
  function ring(x, y, rx, alpha) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, rx * 0.45, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(229,201,112," + alpha + ")";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  function still() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 1; i <= 4; i++) ring(w * 0.72, h * 0.28, i * 55, 0.28 - i * 0.05);
  }
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    rings = rings.filter(function (d) { return now - d.t < 3200; });
    rings.forEach(function (d) {
      for (var i = 0; i < 3; i++) {
        var age = (now - d.t) / 3200 - i * 0.12;
        if (age > 0) ring(d.x, d.y, age * 260, (1 - age) * d.a);
      }
    });
    raf = rings.length ? requestAnimationFrame(draw) : 0;
  }
  function drop(x, y, a) {
    if (rings.length > 14) rings.shift();
    rings.push({ x: x, y: y, a: a, t: performance.now() });
    if (!raf) raf = requestAnimationFrame(draw);
  }
  size();
  window.addEventListener("resize", size);
  if (calm) return;

  function point(e, a, gap) {
    var now = performance.now();
    if (now - last < gap) return;
    last = now;
    var r = canvas.getBoundingClientRect();
    drop(e.clientX - r.left, e.clientY - r.top, a);
  }
  hero.addEventListener("pointerdown", function (e) { point(e, 0.7, 0); });
  hero.addEventListener("pointermove", function (e) { point(e, 0.35, 280); });

  function idle() {
    if (visible && !document.hidden && !document.documentElement.classList.contains("motion-off")) drop(w * (0.45 + Math.random() * 0.45), h * (0.12 + Math.random() * 0.35), 0.45);
  }
  idle();
  timer = setInterval(idle, 1900);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
  }
})();
