(function () {
  var bar = document.getElementById("bar");
  var links = [].slice.call(document.querySelectorAll(".site-head nav a"));
  var targets = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";

    var y = h.scrollTop + 90, current = null;
    for (var i = 0; i < targets.length; i++) {
      if (targets[i].offsetTop <= y) current = targets[i].id;
    }
    links.forEach(function (a) {
      a.classList.toggle("on", current !== null && a.getAttribute("href") === "#" + current);
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // four layers
  var box = document.getElementById("layers");
  if (box) {
    var tabs = [].slice.call(box.querySelectorAll("[role=tab]"));
    var panels = [].slice.call(box.querySelectorAll(".panel"));
    function pick(n) {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(+t.dataset.l === n)); });
      panels.forEach(function (p) { p.classList.toggle("hide", +p.dataset.p !== n); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(+t.dataset.l); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var next = tabs[(i + d + tabs.length) % tabs.length];
        next.focus();
        pick(+next.dataset.l);
      });
    });
  }

  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("on", "go");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });

  document.querySelectorAll(".card, .impact .row, .goal, .timeline li, .record, .scope > div, .algo article, .notuse > div, .stmt > div").forEach(function (el) {
    el.classList.add("rv");
    io.observe(el);
  });
  document.querySelectorAll(".metrics").forEach(function (el) { io.observe(el); });
})();
