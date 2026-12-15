/* LY云计算 · 交互 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- 导航滚动状态 ---------------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 8) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- 移动端菜单 ---------------- */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------------- 滚动淡入 ---------------- */
  var items = document.querySelectorAll(".rv");
  if (!reduce && "IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------------- FAQ 手风琴 ---------------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    var body = item.querySelector(".faq-a");
    if (!btn || !body) return;

    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");

      faqItems.forEach(function (other) {
        if (other === item || !other.classList.contains("open")) return;
        other.classList.remove("open");
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-a").style.maxHeight = null;
      });

      item.classList.toggle("open", !isOpen);
      btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      body.style.maxHeight = isOpen ? null : body.scrollHeight + "px";
    });
  });

  window.addEventListener("resize", function () {
    document.querySelectorAll(".faq-item.open .faq-a").forEach(function (b) {
      b.style.maxHeight = b.scrollHeight + "px";
    });
  });

  /* ---------------- 样机轻微视差 ---------------- */
  var stage = document.querySelector(".stage");
  var laptop = document.querySelector(".laptop");
  var phone = document.querySelector(".phone");
  if (stage && laptop && !reduce && window.matchMedia("(pointer:fine)").matches) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var r = stage.getBoundingClientRect();
        var p = Math.max(-1, Math.min(1, (r.top / window.innerHeight) * 1.4));
        laptop.style.transform = "translateY(" + (p * 10).toFixed(2) + "px)";
        if (phone) phone.style.transform = "rotate(1.5deg) translateY(" + (p * 22).toFixed(2) + "px)";
        ticking = false;
      });
    }, { passive: true });
  }
  /* ---------------- 应用内入口是 pc.html，隐藏绕回选择页的链接 ---------------- */
  (function () {
    var h = location.hostname;
    var isPages = /(^|\.)github\.io$/i.test(h) || /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(h);
    if (isPages) return;
    document.querySelectorAll(".home-link").forEach(function (a) {
      a.parentNode.removeChild(a);
    });
  })();
})();