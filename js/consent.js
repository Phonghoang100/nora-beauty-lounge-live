/* Nora Beauty Lounge: cookie choice (no dependencies)
   Analytics stays off until a visitor accepts. Global Privacy Control counts as "decline".
   Announces every choice with a "nora:consent" event; js/analytics.js listens for it. */
(function () {
  "use strict";
  var KEY = "nora-consent", YEAR = 365 * 864e5;
  var gpc = navigator.globalPrivacyControl === true;
  var root = document.documentElement, box = null, opener = null;

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      return c && typeof c.analytics === "boolean" && Date.now() - c.at < YEAR ? c : null;
    } catch (err) { return null; }
  }
  function close() {
    if (!box) return;
    box.remove(); box = null;
    root.classList.remove("cc-open");
    root.style.removeProperty("--cc-h");
    if (opener) { opener.focus(); opener = null; }
  }
  function choose(yes) {
    try { localStorage.setItem(KEY, JSON.stringify({ analytics: yes, at: Date.now() })); } catch (err) { /* storage blocked */ }
    document.dispatchEvent(new CustomEvent("nora:consent", { detail: { analytics: yes } }));
    status.textContent = yes ? "Analytics cookies accepted." : "Analytics cookies declined.";
    close();
  }
  function open(from) {
    if (box) { box.querySelector("button").focus(); return; }
    opener = from || null;
    var c = read();
    var now = gpc ? "Your browser sends a Global Privacy Control signal, so analytics is off."
      : c ? "Right now analytics is " + (c.analytics ? "on." : "off.") : "";
    box = document.createElement("section");
    box.className = "cc";
    box.setAttribute("aria-label", "Cookie choices");
    box.innerHTML = '<div class="cc__in"><p class="cc__text">May we use Google Analytics cookies to see which pages are useful? ' +
      'They stay off unless you accept, and the site works the same either way. <span class="cc__now"></span> ' +
      '<a href="/cookies">Cookie Policy</a></p>' +
      '<div class="cc__btns"><button type="button" data-cc="no">' + (gpc ? "Close" : "Decline") + "</button>" +
      (gpc ? "" : '<button type="button" data-cc="yes">Accept</button>') + "</div></div>";
    box.querySelector(".cc__now").textContent = now;
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cc]");
      if (b) choose(b.getAttribute("data-cc") === "yes");
    });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && opener) close(); });
    var skip = document.querySelector(".skip-link");
    if (skip) skip.insertAdjacentElement("afterend", box); else document.body.prepend(box);
    root.classList.add("cc-open");
    var fit = function () { if (box) root.style.setProperty("--cc-h", box.offsetHeight + "px"); };
    fit();
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box);
    if (opener) {
      var link = box.querySelector("a"), sub = "/Nora-Beauty-Lounge-Staging";
      if (location.pathname.indexOf(sub) === 0) link.setAttribute("href", sub + "/cookies");
      box.querySelector("button").focus();
    }
  }

  var status = document.createElement("p");
  status.className = "visually-hidden";
  status.setAttribute("role", "status");
  document.body.appendChild(status);

  var legal = document.querySelector(".footer-legal");
  if (legal) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = "footer-btn"; b.textContent = "Cookie Settings";
    b.addEventListener("click", function () { open(b); });
    li.appendChild(b); legal.appendChild(li);
  }
  if (!read() && !gpc) open();
})();
