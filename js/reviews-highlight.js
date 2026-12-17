/* Google rating highlight: count-up, star fill, pause control */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var score = document.querySelector("[data-rv-score]");
  var count = document.querySelector("[data-rv-count]");
  var section = document.querySelector(".rv");
  var pause = document.querySelector(".rv__pause");

  if (pause && section) {
    pause.addEventListener("click", function () {
      var on = section.classList.toggle("is-paused");
      pause.setAttribute("aria-pressed", on ? "true" : "false");
      pause.textContent = on ? "Play reviews" : "Pause reviews";
    });
  }
  if (!score) return;

  function run() {
    score.classList.add("is-on");
    if (!count || calm) return;
    var to = parseFloat(count.getAttribute("data-to")), t0 = performance.now(), dur = 1600;
    (function tick(now) {
      var p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      count.textContent = (to * e).toFixed(1);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  if (calm || !("IntersectionObserver" in window)) { score.classList.add("is-on"); return; }
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { io.disconnect(); run(); }
  }, { threshold: 0.4 });
  io.observe(score);
})();
