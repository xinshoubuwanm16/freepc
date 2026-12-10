/* LY云计算 · 入口延迟探测
   对 [data-pl] 指向的地址做 HEAD 探测，取三轮往返耗时最小值显示。 */
(function () {
  "use strict";

  var els = Array.prototype.slice.call(document.querySelectorAll("[data-pl]"));
  if (!els.length) return;

  var TIMEOUT = 6000;
  var ROUNDS = 3;

  function grade(ms) {
    if (ms === null || ms === undefined) return "none";
    if (ms < 120) return "good";
    if (ms < 300) return "mid";
    return "bad";
  }

  function paint(el, ms) {
    var b = el.querySelector("b");
    if (!b) return;
    if (ms === null || ms === undefined) {
      el.setAttribute("data-s", "none");
      b.textContent = "不可达";
    } else {
      el.setAttribute("data-s", grade(ms));
      b.textContent = Math.round(ms) + " ms";
    }
  }

  if (!window.fetch || !window.performance) {
    els.forEach(function (el) { paint(el, null); });
    return;
  }

  function probe(url) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var opts = { method: "HEAD", cache: "no-store" };
    if (/^https?:/i.test(url)) opts.mode = "no-cors";
    if (ctrl) opts.signal = ctrl.signal;

    var t0 = performance.now();
    var run = fetch(url, opts).then(function () {
      return performance.now() - t0;
    }, function () {
      return null;
    });

    var guard = new Promise(function (resolve) {
      setTimeout(function () { resolve(null); }, TIMEOUT);
    });

    return Promise.race([run, guard]).then(function (t) {
      if (ctrl) { try { ctrl.abort(); } catch (e) {} }
      return t;
    });
  }

  var running = false;

  function run() {
    if (running) return;
    running = true;

    var mins = els.map(function (el) {
      var b = el.querySelector("b");
      el.removeAttribute("data-s");
      if (b) b.textContent = "测速中";
      return null;
    });

    var rounds = 0;

    function round() {
      var jobs = els.map(function (el, i) {
        return probe(el.getAttribute("data-pl")).then(function (t) {
          if (t === null) return;
          mins[i] = mins[i] === null ? t : Math.min(mins[i], t);
          paint(el, mins[i]);
        });
      });
      return Promise.all(jobs).then(function () {
        rounds++;
        if (rounds < ROUNDS) return round();
      });
    }

    return round().then(function () {
      els.forEach(function (el, i) { if (mins[i] === null) paint(el, null); });
      running = false;
    });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      var seen = false;
      entries.forEach(function (en) { if (en.isIntersecting) seen = true; });
      if (!seen) return;
      obs.disconnect();
      run();
    }, { rootMargin: "100px" });
    io.observe(els[0]);
  } else {
    run();
  }
})();
